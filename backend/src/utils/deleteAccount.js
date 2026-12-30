import User from "../models/User.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Story from "../models/Story.js";
import Reel from "../models/Reel.js";
import SquadPost from "../models/SquadPost.js";
import Event from "../models/Event.js";
import Community from "../models/Community.js";
import Membership from "../models/Membership.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Notification from "../models/Notification.js";
import Report from "../models/Report.js";
import { removeUpload } from "./imageFiles.js";

const noTouch = { timestamps: false };

// Hands each owned community to its oldest other member, or deletes it if there is none
const releaseCommunities = async (userId) => {
  for (const community of await Community.find({ owner: userId })) {
    const next = await Membership.findOne({ community: community._id, user: { $ne: userId } }).sort({ createdAt: 1, _id: 1 });
    if (next) {
      await Membership.updateOne({ _id: next._id }, { role: "owner" });
      await Community.updateOne({ _id: community._id }, { owner: next.user });
    } else {
      await Post.updateMany({ community: community._id }, { community: null }, noTouch);
      await Membership.deleteMany({ community: community._id });
      await community.deleteOne();
    }
  }
  for (const membership of await Membership.find({ user: userId })) {
    const { deletedCount } = await Membership.deleteOne({ _id: membership._id });
    if (deletedCount) await Community.updateOne({ _id: membership.community }, { $inc: { membersCount: -1 } });
  }
};

// Every step can safely run again. The user record goes last, so a failed attempt can be retried.
const deleteAccount = async (user) => {
  const id = user._id;
  const [posts, stories, reels] = await Promise.all([
    Post.find({ author: id }).select("image"),
    Story.find({ author: id }).select("image"),
    Reel.find({ author: id }).select("video"),
  ]);
  const postIds = posts.map((p) => p._id);

  // Uploaded files
  for (const url of [user.avatar, user.coverImage, ...posts.map((p) => p.image), ...stories.map((s) => s.image), ...reels.map((r) => r.video)]) {
    if (url) await removeUpload(url);
  }

  // Comments on other people's posts, then fix their counts
  const commented = await Comment.find({ author: id, post: { $nin: postIds } }).distinct("post");
  await Comment.deleteMany({ $or: [{ author: id }, { post: { $in: postIds } }] });
  for (const post of commented) {
    await Post.updateOne({ _id: post }, { commentsCount: await Comment.countDocuments({ post }) }, noTouch);
  }

  // Posts, stories, likes, votes and saves
  await Post.deleteMany({ author: id });
  await Story.deleteMany({ author: id });
  await Story.updateMany({ viewers: id }, { $pull: { viewers: id } }, noTouch);
  await Reel.deleteMany({ author: id });
  await Post.updateMany({ likes: id }, { $pull: { likes: id } }, noTouch);
  await Post.updateMany({ "poll.options.votes": id }, { $pull: { "poll.options.$[].votes": id } }, noTouch);
  await User.updateMany({ savedPosts: { $in: postIds } }, { $pull: { savedPosts: { $in: postIds } } });

  // Followers
  await User.updateMany(
    { $or: [{ followers: id }, { following: id }, { followRequests: id }] },
    { $pull: { followers: id, following: id, followRequests: id } }
  );

  // Squads and events. An accepted player gives their slot back.
  await SquadPost.deleteMany({ author: id });
  await SquadPost.updateMany(
    { requests: { $elemMatch: { user: id, status: "accepted" } } },
    { $inc: { slots: 1 }, $set: { status: "open" }, $pull: { requests: { user: id } } }
  );
  await SquadPost.updateMany({ "requests.user": id }, { $pull: { requests: { user: id } } });
  await Event.deleteMany({ host: id });
  await Event.updateMany({ attendees: id }, { $pull: { attendees: id } });

  await releaseCommunities(id);

  // Messages stay for the other people and show as "Deleted user". Empty chats are removed.
  const chatIds = await Conversation.find({ members: id }).distinct("_id");
  await Conversation.updateMany({ _id: { $in: chatIds } }, { $pull: { members: id } });
  const empty = await Conversation.find({ _id: { $in: chatIds }, members: { $size: 0 } }).distinct("_id");
  await Message.deleteMany({ conversation: { $in: empty } });
  await Conversation.deleteMany({ _id: { $in: empty } });

  await Notification.deleteMany({ $or: [{ user: id }, { actor: id }, { target: { $in: postIds } }] });
  await Report.deleteMany({ $or: [{ reporter: id }, { target: { $in: [id, ...postIds] } }] });

  await User.deleteOne({ _id: id });
};

export default deleteAccount;

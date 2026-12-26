import Notification from "../models/Notification.js";
import { emitTo } from "../socket.js";

// Never fails the main request. You are not notified about your own actions.
const notify = async (userIds, actor, type, target, detail) => {
  try {
    for (const user of userIds) {
      if (String(user) === String(actor)) continue;
      const data = { user, actor, type, target, detail };
      // Every comment notifies; the rest notify once, so like/unlike cannot spam
      if (type === "comment") await Notification.create(data);
      else if (!(await Notification.updateOne(data, { $setOnInsert: { read: false } }, { upsert: true })).upsertedCount) continue;
      emitTo([user], "notification", {});
    }
  } catch (error) {
    console.error("Notification failed:", error.message);
  }
};

export default notify;

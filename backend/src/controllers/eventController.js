import Event from "../models/Event.js";
import notify from "../utils/notify.js";
import ApiError from "../utils/ApiError.js";
import { PAGE_SIZE, wrap, getPage, isId, text, whole, requireGame } from "../utils/http.js";

const POPULATE = [{ path: "host", select: "name username" }, { path: "game", select: "name" }];
const toEvent = (e, me) => ({
  id: e._id,
  title: e.title,
  description: e.description,
  game: e.game?.name || "",
  type: e.type,
  startsAt: e.startsAt,
  host: e.host?.name || "Deleted user",
  capacity: e.capacity,
  registeredCount: e.attendees.length,
  registered: e.attendees.some((a) => String(a) === String(me._id)),
  isHost: String(e.host?._id) === String(me._id),
  canDelete: String(e.host?._id) === String(me._id) || me.role === "admin",
});

const find = async (id) => {
  const event = isId(id) && (await Event.findById(id));
  if (!event) throw new ApiError(404, "Event not found");
  return event;
};

export const listEvents = wrap(async (req, res) => {
  const page = getPage(req);
  const { game, type, mine } = req.query;
  const filter = {};
  if (mine === "true") filter.$or = [{ attendees: req.user._id }, { host: req.user._id }];
  else filter.startsAt = { $gte: new Date() };
  if (isId(game)) filter.game = game;
  if (["scrim", "tournament", "meetup"].includes(type)) filter.type = type;
  const docs = await Event.find(filter)
    .sort({ startsAt: mine === "true" ? -1 : 1, _id: 1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE + 1)
    .populate(POPULATE);
  res.json({ success: true, hasMore: docs.length > PAGE_SIZE, items: docs.slice(0, PAGE_SIZE).map((e) => toEvent(e, req.user)) });
});

export const createEvent = wrap(async (req, res) => {
  const body = req.body || {};
  const startsAt = new Date(typeof body.startsAt === "string" ? body.startsAt : "");
  if (!(startsAt > new Date())) throw new ApiError(400, "Choose a date and time in the future");
  if (!["scrim", "tournament", "meetup"].includes(body.type)) throw new ApiError(400, "Choose an event type");
  const event = await Event.create({
    title: text(body.title, "Title", 60, 3),
    description: text(body.description, "Description", 300),
    game: await requireGame(body.game),
    type: body.type,
    startsAt,
    capacity: whole(body.capacity, "Capacity", 2, 500),
    host: req.user._id,
  });
  await event.populate(POPULATE);
  res.status(201).json({ success: true, item: toEvent(event, req.user) });
});

export const register = wrap(async (req, res) => {
  const event = await find(req.params.id);
  const result = await Event.updateOne(
    {
      _id: event._id,
      startsAt: { $gt: new Date() },
      attendees: { $ne: req.user._id },
      $expr: { $lt: [{ $size: "$attendees" }, "$capacity"] },
    },
    { $push: { attendees: req.user._id } }
  );
  if (!result.modifiedCount) throw new ApiError(409, "You are already registered, or the event is full or has started");
  await notify([event.host], req.user._id, "event_register", event._id, event.title);
  res.json({ success: true });
});

export const unregister = wrap(async (req, res) => {
  const event = await find(req.params.id);
  await Event.updateOne({ _id: event._id }, { $pull: { attendees: req.user._id } });
  res.json({ success: true });
});

export const deleteEvent = wrap(async (req, res) => {
  const event = await find(req.params.id);
  if (String(event.host) !== String(req.user._id) && req.user.role !== "admin") throw new ApiError(403, "Only the host can delete this event");
  await event.deleteOne();
  if (event.startsAt > new Date()) await notify(event.attendees, req.user._id, "event_cancelled", event._id, event.title);
  res.json({ success: true });
});

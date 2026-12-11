
const Event = require("../models/Event");
const asyncHandler = require("../utils/asyncHandler");

// LIST EVENTS
const listEvents = asyncHandler(async (req, res) => {
 if (!req.user) {
  return res.status(401).json({
    success: false,
    message: "User authentication failed. Please log in again."
  });
}

const filter = {};

// Admins can see all events.
if (req.user.role !== "admin") {
    filter.$or = [
      { status: "approved" },
      { status: { $exists: false } }
    ];
  }

  const events = await Event.find(filter)
    .populate("createdBy", "name role")
    .sort({ startsAt: 1 });

  res.json({
    success: true,
    count: events.length,
    events
  });
});

// CREATE EVENT
// CREATE EVENT
const createEvent = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    venue,
    startsAt,
    endsAt,
    capacity
  } = req.body;

  if (!title || !description || !venue || !startsAt) {
    return res.status(400).json({
      success: false,
      message: "Title, description, venue and start date are required."
    });
  }

  const event = await Event.create({
    title,
    description,
    category,
    venue,
    startsAt,
    endsAt,
    capacity,
    createdBy: req.user._id,
    status: req.user.role === "admin" ? "approved" : "pending"
  });

  res.status(201).json({
    success: true,
    message: "Event created successfully.",
    event
  });
});

// REGISTER FOR EVENT
const registerForEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({
      success: false,
      message: "Event not found."
    });
  }

  if (event.status !== "approved") {
    return res.status(403).json({
      success: false,
      message: "This event is not available for registration."
    });
  }

  const alreadyRegistered = event.registrations.some(
    (id) => id.equals(req.user._id)
  );

  if (alreadyRegistered) {
    return res.status(409).json({
      success: false,
      message: "You are already registered."
    });
  }

  if (event.registrations.length >= event.capacity) {
    return res.status(409).json({
      success: false,
      message: "This event has reached capacity."
    });
  }

  event.registrations.push(req.user._id);
  await event.save();

  res.json({
    success: true,
    message: "Successfully registered for the event.",
    event
  });
});

// DELETE EVENT
const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({
      success: false,
      message: "Event not found."
    });
  }

  if (
    req.user.role !== "admin" &&
    !event.createdBy.equals(req.user._id)
  ) {
    return res.status(403).json({
      success: false,
      message: "You cannot delete this event."
    });
  }

  await event.deleteOne();

  res.json({
    success: true,
    message: "Event deleted."
  });
});

module.exports = {
  listEvents,
  createEvent,
  registerForEvent,
  deleteEvent
};


const Event = require("../models/Event");
const asyncHandler = require("../utils/asyncHandler");

// GET ALL EVENTS FOR ADMIN
const getAllEvents = asyncHandler(async (req, res) => {
  const events = await Event.find()
    .populate("createdBy", "name email role")
    .populate("registrations", "name email")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    totalEvents: events.length,
    events
  });
});

// APPROVE OR REJECT EVENT
const updateEventStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!["approved", "rejected", "pending"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid event status."
    });
  }

  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({
      success: false,
      message: "Event not found."
    });
  }

  event.status = status;
  await event.save();

  res.json({
    success: true,
    message: `Event ${status} successfully.`,
    event
  });
});

// UPDATE EVENT DETAILS
const updateEvent = asyncHandler(async (req, res) => {
  const allowedFields = [
    "title",
    "description",
    "category",
    "venue",
    "startsAt",
    "endsAt",
    "capacity"
  ];

  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  const event = await Event.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!event) {
    return res.status(404).json({
      success: false,
      message: "Event not found."
    });
  }

  res.json({
    success: true,
    message: "Event updated successfully.",
    event
  });
});

module.exports = {
  getAllEvents,
  updateEventStatus,
  updateEvent
};

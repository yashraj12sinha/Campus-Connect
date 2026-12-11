
const Announcement = require("../models/Announcement");
const asyncHandler = require("../utils/asyncHandler");

const listAnnouncements = asyncHandler(async (req, res) => {
  let audience;

  if (req.user?.role === "admin") {
    audience = ["all", "students", "faculty"];
  } else if (req.user?.role === "faculty") {
    audience = ["all", "faculty"];
  } else {
    audience = ["all", "students"];
  }

  const announcements = await Announcement.find({
    audience: { $in: audience }
  })
    .populate("createdBy", "name role")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: announcements.length,
    announcements
  });
});

const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, message, audience = "all" } = req.body;

  if (!title?.trim() || !message?.trim()) {
    return res.status(400).json({
      success: false,
      message: "Title and message are required."
    });
  }

  if (!["all", "students", "faculty"].includes(audience)) {
    return res.status(400).json({
      success: false,
      message: "Invalid announcement audience."
    });
  }

  const announcement = await Announcement.create({
    title: title.trim(),
    message: message.trim(),
    audience,
    createdBy: req.user._id
  });

  const populatedAnnouncement = await announcement.populate(
    "createdBy",
    "name role"
  );

  res.status(201).json({
    success: true,
    announcement: populatedAnnouncement
  });
});

module.exports = {
  listAnnouncements,
  createAnnouncement
};

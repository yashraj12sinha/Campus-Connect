const LostFound = require("../models/LostFound");
const asyncHandler = require("../utils/asyncHandler");

const listItems = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.type && ["lost", "found"].includes(req.query.type)) filter.type = req.query.type;
  if (req.query.status && ["open", "resolved"].includes(req.query.status)) filter.status = req.query.status;
  const items = await LostFound.find(filter).populate("reportedBy", "name").sort({ createdAt: -1 });
  res.json({ success: true, count: items.length, items });
});

const createItem = asyncHandler(async (req, res) => {
  const { title, description, type, location, eventDate, contactInfo } = req.body;
  if (!title || !description || !type || !location || !contactInfo) {
    return res.status(400).json({ success: false, message: "Title, description, type, location and contact info are required." });
  }
  const item = await LostFound.create({
    title, description, type, location, eventDate, contactInfo, reportedBy: req.user._id
  });
  res.status(201).json({ success: true, item });
});

const updateItemStatus = asyncHandler(async (req, res) => {
  const item = await LostFound.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: "Lost-and-found item not found." });
  if (req.user.role !== "admin" && !item.reportedBy.equals(req.user._id)) {
    return res.status(403).json({ success: false, message: "You cannot update this item." });
  }
  if (!["open", "resolved"].includes(req.body.status)) {
  return res.status(400).json({
    success: false,
    message: "Status must be either open or resolved."
  });
}

item.status = req.body.status;
  await item.save();
  res.json({ success: true, item });
});

module.exports = { listItems, createItem, updateItemStatus };

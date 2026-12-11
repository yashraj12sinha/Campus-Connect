const Club = require("../models/Club");
const asyncHandler = require("../utils/asyncHandler");

const listClubs = asyncHandler(async (req, res) => {
  const clubs = await Club.find().populate("createdBy", "name").sort({ name: 1 });
  res.json({ success: true, count: clubs.length, clubs });
});

const createClub = asyncHandler(async (req, res) => {
  const { name, description, category } = req.body;
  if (!name || !description) return res.status(400).json({ success: false, message: "Name and description are required." });
  const club = await Club.create({ name, description, category, createdBy: req.user._id });
  res.status(201).json({ success: true, club });
});

const joinClub = asyncHandler(async (req, res) => {
  const club = await Club.findById(req.params.id);
  if (!club) return res.status(404).json({ success: false, message: "Club not found." });
  if (!club.members.some((id) => id.equals(req.user._id))) {
    club.members.push(req.user._id);
    await club.save();
  }
  res.json({ success: true, message: "You are now a member of this club.", club });
});

module.exports = { listClubs, createClub, joinClub };
// LEAVE CLUB
const leaveClub = asyncHandler(async (req, res) => {
  const club = await Club.findById(req.params.id);

  if (!club) {
    return res.status(404).json({
      success: false,
      message: "Club not found."
    });
  }

  const isMember = club.members.some(
    (id) => id.equals(req.user._id)
  );

  if (!isMember) {
    return res.status(400).json({
      success: false,
      message: "You are not a member of this club."
    });
  }

  club.members = club.members.filter(
    (id) => !id.equals(req.user._id)
  );

  await club.save();

  res.json({
    success: true,
    message: "You have left the club successfully.",
    club
  });
});
module.exports = {
  listClubs,
  createClub,
  joinClub,
  leaveClub
};

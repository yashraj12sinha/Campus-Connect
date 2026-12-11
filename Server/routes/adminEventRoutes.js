
const express = require("express");
const router = express.Router();

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

const {
  getAllEvents,
  updateEventStatus,
  updateEvent
} = require("../controllers/adminEventController");

router.use(protect, authorize("admin"));

router.get("/", getAllEvents);
router.patch("/:id/status", updateEventStatus);
router.patch("/:id", updateEvent);

module.exports = router;

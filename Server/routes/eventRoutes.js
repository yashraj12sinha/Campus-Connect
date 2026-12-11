const express = require("express");
const router = express.Router();

const {
  listEvents,
  createEvent,
  registerForEvent,
  deleteEvent
} = require("../controllers/eventController");

const { protect, authorize } = require("../middleware/authMiddleware");

// All routes require authentication
router.use(protect);

router.get("/", listEvents);

router.post("/", authorize("faculty", "admin"), createEvent);

router.post("/:id/register", authorize("student"), registerForEvent);

router.delete("/:id", deleteEvent);

module.exports = router;
const router = require("express").Router();
const { listAnnouncements, createAnnouncement } = require("../controllers/announcementController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.get("/", protect, listAnnouncements);
router.post("/", protect, authorize("faculty", "admin"), createAnnouncement);

module.exports = router;


const router = require("express").Router();

const {
  listClubs,
  createClub,
  joinClub,
  leaveClub
} = require("../controllers/clubController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.get("/", listClubs);
router.post("/", protect, authorize("faculty", "admin"), createClub);
router.post("/:id/join", protect, authorize("student"), joinClub);
router.delete("/:id/leave", protect, authorize("student"), leaveClub);

module.exports = router;

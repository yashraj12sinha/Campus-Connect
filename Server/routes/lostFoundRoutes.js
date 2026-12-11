const router = require("express").Router();
const { listItems, createItem, updateItemStatus } = require("../controllers/lostFoundController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", listItems);
router.post("/", protect, createItem);
router.patch("/:id/status", protect, updateItemStatus);

module.exports = router;

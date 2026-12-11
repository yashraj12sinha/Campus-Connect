const router = require("express").Router();
const { listPosts, createPost, toggleLike } = require("../controllers/postController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", listPosts);
router.post("/", protect, createPost);
router.post("/:id/like", protect, toggleLike);

module.exports = router;

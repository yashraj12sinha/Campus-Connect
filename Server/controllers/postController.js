const Post = require("../models/Post");
const asyncHandler = require("../utils/asyncHandler");

const listPosts = asyncHandler(async (req, res) => {
  const posts = await Post.find().populate("author", "name role").sort({ createdAt: -1 });
  res.json({ success: true, count: posts.length, posts });
});

const createPost = asyncHandler(async (req, res) => {
  const { content } = req.body;
  if (!content || !content.trim()) return res.status(400).json({ success: false, message: "Post content is required." });
  const post = await Post.create({ content, author: req.user._id });
  await post.populate("author", "name role");
  res.status(201).json({ success: true, post });
});

const toggleLike = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ success: false, message: "Post not found." });
  const index = post.likes.findIndex((id) => id.equals(req.user._id));
  if (index >= 0) post.likes.splice(index, 1);
  else post.likes.push(req.user._id);
  await post.save();
  res.json({ success: true, liked: index < 0, likesCount: post.likes.length });
});

module.exports = { listPosts, createPost, toggleLike };

const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middleware/authMiddleware");

const {
  getAllUsers,
  updateUserRole,
  updateUserStatus,
  deleteUser
} = require("../controllers/adminController");

// All routes below require an authenticated admin.
router.use(protect, authorize("admin"));

router.get("/users", getAllUsers);
router.patch("/users/:id/role", updateUserRole);
router.patch("/users/:id/status", updateUserStatus);
router.delete("/users/:id", deleteUser);

module.exports = router;
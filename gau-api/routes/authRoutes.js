const express = require("express");
const {
  registerUser,
  loginUser,
  logoutUser,
  getAllUsers,
} = require("../controllers/authController.js");
const { protect, adminOnly } = require("../middleware/authMiddleware.js");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.get("/users", protect, adminOnly, getAllUsers);

module.exports = router;

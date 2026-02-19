const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");

// ===== Multer setup =====
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "..", "uploads");
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

// ===== Auth APIs =====
router.post("/register", userController.registerUser);
router.post("/verify-otp", userController.verifyOtp);
router.post("/login", userController.loginUser);

// ===== User APIs =====
router.get("/users/:id", authMiddleware, userController.getUserById);
router.put(
  "/users/:id",
  authMiddleware,
  upload.single("profileImage"),
  userController.updateUser
);

//  DELETE OWN ACCOUNT (soft delete + confirmation)
router.delete(
  "/users/me",
  authMiddleware,
  userController.deleteMyAccount
);

module.exports = router;

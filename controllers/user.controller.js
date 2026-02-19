const db = require("../models");
const User = db.User;
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// ============================== Register user =======================================================
exports.registerUser = async (req, res) => {
  try {
    const { fullName, dateOfBirth, gender, fatherName, motherName,
      phone, email, password, city, state, pincode, username, bio, role } = req.body;

    if (!fullName || !dateOfBirth || !gender || !fatherName || !motherName || !phone || !email || !password) {
      return res.status(400).json({ success: false, message: "Required fields missing" });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ success: false, message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    const user = await User.create({
      fullName, dateOfBirth, gender, fatherName, motherName,
      phone, email, password: hashedPassword, city, state, pincode,
      username, bio, role: role || "user", otp, otpExpires, status: "pending"
    });

    console.log(`OTP for ${email}: ${otp}`); // For testing
    return res.status(200).json({
      success: true,
      message: "OTP generated. Verify OTP to complete registration.",
      data: { email: user.email, otpSent: true }
    });

  } catch (err) {
    console.log("RegisterUser Error:", err);
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ success: false, message: "Email or phone already exists" });
    }
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// -------------------- VERIFY OTP --------------------
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ success: false, message: "Email and OTP required" });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (user.status !== "pending") return res.status(400).json({ success: false, message: "User already verified" });

    if (user.otp !== otp) return res.status(400).json({ success: false, message: "Invalid OTP" });
    if (new Date() > user.otpExpires) return res.status(400).json({ success: false, message: "OTP expired" });

    user.status = "active";
    user.emailVerified = true;
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    return res.status(200).json({ success: true, message: "User verified and registration completed", data: { email: user.email } });

  } catch (err) {
    console.log("VerifyOtp Error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};


// ============================== Login =======================================================
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password required" });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (user.status !== "active") return res.status(403).json({ success: false, message: "User not verified" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success: false, message: "Incorrect password" });

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || "secretkey", { expiresIn: "1h" });

    return res.status(200).json({ success: true, message: "Login successful", token });
  } catch (err) {
    console.log("Login Error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ==============================GET USER BY ID =======================================================

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      attributes: { exclude: ["password", "otp", "otpExpires"] }
    });

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    return res.status(200).json({ success: true, data: user });
  } catch (err) {
    console.log("GetUser Error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ============================== Update User ===========================================================
exports.updateUser = async (req, res) => {
  try {
    const userId = req.params.id;

    // Find user
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    // Ensure logged-in user can update only own profile (optional)
    if (req.user.id !== user.id) {
      return res.status(403).json({ success: false, message: "Forbidden: cannot update other users" });
    }

    // Handle profile image
    if (req.file) {
      // Remove old profile image if exists
      if (user.profileImage) {
        const oldPath = path.join(__dirname, "..", "uploads", user.profileImage);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      user.profileImage = req.file.filename;
    }

    // Update other fields
    const updatableFields = ["fullName", "phone", "email", "city", "state", "pincode", "username", "bio"];
    updatableFields.forEach(field => {
      if (req.body[field] !== undefined) user[field] = req.body[field];
    });

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        phone: user.phone,
        profileImage: user.profileImage,
        city: user.city,
        state: user.state,
        pincode: user.pincode,
        bio: user.bio,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });

  } catch (err) {
    console.log("UpdateUser Error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};


// ============================== Delete My Account (Soft Delete + Confirmation) ======================
exports.deleteMyAccount = async (req, res) => {
  try {
    const userId = req.user.id;
    const { confirm } = req.body || {};

    // Confirmation check
    if (!confirm) {
      return res.status(400).json({
        success: false,
        message: "Please confirm account deletion"
      });
    }

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (user.status === "blocked") {
      return res.status(400).json({
        success: false,
        message: "Account already deleted"
      });
    }

    // Soft delete
    user.status = "blocked";
    user.deletedAt = new Date();
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Your account has been deleted successfully (soft delete)"
    });

  } catch (err) {
    console.log("DeleteAccount Error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


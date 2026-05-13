const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const { validationResult } = require("express-validator");

const ApiError = require("../utils/ApiError");
const { User, USER_ROLES, VALID_BLOOD_GROUPS } = require("../models/User");

const signToken = (user) => {
  const secret = process.env.JWT_SECRET;
  return jwt.sign(
    { role: user.role, email: user.email },
    secret,
    { subject: user._id.toString(), expiresIn: "7d" }
  );
};

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, "Validation error", errors.array());
  }

  const { name, email, password, role, phone, bloodGroup, location } = req.body;

  if (!USER_ROLES.includes(role)) {
    throw new ApiError(400, "Invalid role");
  }

  if (role === "Admin") {
    throw new ApiError(403, "Admin registration is not allowed through this public endpoint.");
  }

  if ((role === "Donor" || role === "Patient") && (!bloodGroup || !location)) {
    throw new ApiError(400, "bloodGroup and location are required for Donor/Patient");
  }

  if (bloodGroup && !VALID_BLOOD_GROUPS.includes(bloodGroup)) {
    throw new ApiError(400, "Invalid bloodGroup");
  }

  const exists = await User.findOne({ email });
  if (exists) {
    throw new ApiError(409, "Email already registered");
  }

  const saltRounds = 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const user = await User.create({
    name,
    email,
    passwordHash,
    role,
    phone,
    bloodGroup,
    location,
  });

  const token = signToken(user);

  res.status(201).json({
    success: true,
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role, bloodGroup: user.bloodGroup, location: user.location },
  });
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(400, "Validation error", errors.array());
  }

  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user) throw new ApiError(401, "Invalid email or password");

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new ApiError(401, "Invalid email or password");

  const token = signToken(user);

  res.json({
    success: true,
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role, bloodGroup: user.bloodGroup, location: user.location },
  });
};

const forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError(400, "Email is required");

  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, "User not found with this email");

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  user.resetPasswordOTP = otp;
  user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
  await user.save();

  let transporter;
  let isTestAccount = false;

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    const testAccount = await nodemailer.createTestAccount();
    isTestAccount = true;
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  } else {
    transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  const mailOptions = {
    from: isTestAccount ? '"LifeFlow Test" <test@lifeflow.example>' : process.env.EMAIL_USER,
    to: email,
    subject: "Password Reset Request",
    text: `Your password reset OTP is: ${otp}. It will expire in 1 hour.`,
    html: `
      <h3>Password Reset Request</h3>
      <p>Your password reset OTP is: <strong>${otp}</strong></p>
      <p>It will expire in 1 hour.</p>
    `,
  };

  const info = await transporter.sendMail(mailOptions);
  
  if (isTestAccount) {
    console.log("Mock OTP Email Sent! OTP is:", otp);
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  }

  res.json({ success: true, message: "Password reset OTP sent to email", otp });
};

const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword) {
    throw new ApiError(400, "Email, OTP, and newPassword are required");
  }

  const user = await User.findOne({ 
    email, 
    resetPasswordOTP: otp,
    resetPasswordExpires: { $gt: Date.now() } 
  });

  if (!user) {
    throw new ApiError(400, "Invalid or expired OTP");
  }

  const saltRounds = 10;
  user.passwordHash = await bcrypt.hash(newPassword, saltRounds);
  user.resetPasswordOTP = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({ success: true, message: "Password reset successfully" });
};

const changePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    throw new ApiError(400, "oldPassword and newPassword are required");
  }

  const user = await User.findById(req.user.id).select("+passwordHash");
  if (!user) throw new ApiError(404, "User not found");

  const ok = await bcrypt.compare(oldPassword, user.passwordHash);
  if (!ok) throw new ApiError(401, "Incorrect old password");

  const saltRounds = 10;
  user.passwordHash = await bcrypt.hash(newPassword, saltRounds);
  await user.save();

  res.json({ success: true, message: "Password changed successfully" });
};

module.exports = { register, login, forgotPassword, resetPassword, changePassword };


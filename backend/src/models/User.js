const mongoose = require("mongoose");

const USER_ROLES = ["Admin", "Donor", "Patient"];
const VALID_BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    // Stored as hash; exclude from default queries.
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, required: true, enum: USER_ROLES, index: true },
    phone: { type: String, trim: true },

    // Donor/Patient fields (Admin can leave them blank).
    bloodGroup: { type: String, trim: true, enum: VALID_BLOOD_GROUPS },
    location: { type: String, trim: true, index: true },
    age: { type: Number },
    allergies: { type: String, trim: true },
    emergencyContact: { type: String, trim: true },

    resetPasswordOTP: { type: String },
    resetPasswordExpires: { type: Date },
  },
  { timestamps: true }
);

module.exports = {
  User: mongoose.model("User", UserSchema),
  USER_ROLES,
  VALID_BLOOD_GROUPS,
};


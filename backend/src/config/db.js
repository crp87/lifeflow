const mongoose = require("mongoose");

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI in environment variables");
  }

  mongoose.set("strictQuery", true);

  // useNewUrlParser/useUnifiedTopology are defaults in mongoose 6+.
  await mongoose.connect(uri);
};

module.exports = connectDB;


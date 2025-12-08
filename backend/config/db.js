import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected Successfully!");
  } catch (e) {
    console.log("MongoDB Connection Failed: " + e);
    process.exit(1);
  }
};

export default connectDB;

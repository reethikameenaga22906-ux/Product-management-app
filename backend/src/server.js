import app from "./app.js";
import dotenv from "dotenv";
import connectDB from "../config/db.js";
import path from "path";

//load environment variables
dotenv.config({ path: "./.env" });

//connect to MongoDB
connectDB();

//access port
const PORT = process.env.PORT || 3000;

app.listen(PORT, () =>
  console.log(`Server is running on http://localhost:${PORT}`)
);

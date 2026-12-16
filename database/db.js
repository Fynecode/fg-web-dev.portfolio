import mongoose from "mongoose";

import { DB_URI } from "../config/config.js";


export default async function db() {

    if (!DB_URI?.trim()) {
        throw new Error("DB_URI is required.");
    }

    await mongoose.connect(DB_URI, {
        serverSelectionTimeoutMS: 10000
    });

    console.log("MongoDB connected successfully.");

}
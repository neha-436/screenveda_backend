const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");

const User = require("./models/User");
const Session = require("./models/Session");
const mergeIntervals = require("./utils/mergeIntervals");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// 🔌 MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/screenveda").then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// ==============================
// 🔐 LOGIN (Simple version)
// ==============================
app.post("/api/auth/login", async (req, res) => {
    const { username } = req.body;

    let user = await User.findOne({ username });

    if (!user) {
        user = new User({ username });
        await user.save();
    }

    res.json({ user_id: user._id });
});

// ==============================
// 📤 Upload Sessions
// ==============================
app.post("/api/sessions/upload", async (req, res) => {
	console.log("UPLOAD HIT", req.body);
    try {
        const { user_id, sessions } = req.body;

        const sessionDocs = sessions
            .filter(s => s.start_time < s.end_time) // basic validation
            .map(s => ({
                user_id,
                device_id: s.device_id,
                start_time: s.start_time,
                end_time: s.end_time
            }));

        let insertedCount = 0;

        try {
            const result = await Session.insertMany(sessionDocs, { ordered: false });
            insertedCount = result.length;
        } catch (err) {
            // Handles duplicate errors
            if (err.writeErrors) {
                insertedCount = err.result?.nInserted || 0;
            } else {
                throw err;
            }
        }

        res.json({
            uploaded: insertedCount,
            message: "Duplicates skipped automatically"
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// ==============================
// 📥 Get Sessions + Total Time
// ==============================
app.get("/api/sessions", async (req, res) => {
    try {
        const { user_id, date } = req.query;

        const startOfDay = new Date(date);
        startOfDay.setHours(0,0,0,0);

        const endOfDay = new Date(date);
        endOfDay.setHours(23,59,59,999);

        const sessions = await Session.find({
            user_id,
            start_time: { $gte: startOfDay.getTime(), $lte: endOfDay.getTime() }
        });

        // 🔥 Merge intervals
        const merged = mergeIntervals(sessions);

        // 🔥 Calculate total time
        let totalTime = 0;
        merged.forEach(i => {
            totalTime += (i.end - i.start);
        });

        res.json({
            sessions,
            merged_intervals: merged,
            total_time_seconds: Math.floor(totalTime / 1000)
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==============================
app.listen(3000, "0.0.0.0", () => {
    console.log("Server running on port 3000");
});

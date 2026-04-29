const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId,
		ref: "User",
		required: true},
    device_id: { type: String, required: true },
    start_time: { type: Number, required: true },
    end_time: { type: Number, required: true }
});

sessionSchema.index(
  { user_id: 1, start_time: 1, end_time: 1 },
  { unique: true }
);

module.exports = mongoose.model("Session", sessionSchema);

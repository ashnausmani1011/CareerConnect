
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    studentEmail: {
      type: String,
      default: "",
      lowercase: true,
      trim: true
    },

    recruiterEmail: {
      type: String,
      default: "",
      lowercase: true,
      trim: true
    },

    message: {
      type: String,
      required: true
    },

    type: {
      type: String,
      required: true
    },

    isRead: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "Notification",
  notificationSchema
);

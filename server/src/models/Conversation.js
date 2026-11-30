import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["user", "assistant"],
    required: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 12000
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { _id: true });

const conversationSchema = new mongoose.Schema({
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  title: {
    type: String,
    trim: true,
    maxlength: 100,
    default: "New conversation"
  },
  messages: {
    type: [messageSchema],
    default: []
  }
}, { timestamps: true });

conversationSchema.index({ ownerId: 1, updatedAt: -1 });

export default mongoose.model("Conversation", conversationSchema);

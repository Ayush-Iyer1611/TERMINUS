import { Router } from "express";
import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import { askOllama, checkOllama } from "../services/ollama.js";

const router = Router();

function databaseReady() {
  return mongoose.connection.readyState === 1;
}

router.get("/health", async (_req, res) => {
  try {
    const status = await checkOllama();
    res.json(status);
  } catch {
    res.status(503).json({
      connected: false,
      model: process.env.OLLAMA_MODEL || "qwen3:30b",
      available: false,
      message: "Cannot reach the local Ollama service."
    });
  }
});

router.get("/conversations", async (req, res, next) => {
  try {
    if (!databaseReady()) {
      return res.status(503).json({ message: "MongoDB is not connected." });
    }

    const conversations = await Conversation.find({
      ownerId: req.user.sub
    })
      .select("title updatedAt messages")
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();

    res.json({
      conversations: conversations.map(item => ({
        id: item._id,
        title: item.title,
        updatedAt: item.updatedAt,
        messageCount: item.messages.length
      }))
    });
  } catch (error) {
    next(error);
  }
});

router.get("/conversations/:id", async (req, res, next) => {
  try {
    if (!databaseReady()) {
      return res.status(503).json({ message: "MongoDB is not connected." });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid conversation ID." });
    }

    const conversation = await Conversation.findOne({
      _id: req.params.id,
      ownerId: req.user.sub
    }).lean();

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found." });
    }

    res.json({ conversation });
  } catch (error) {
    next(error);
  }
});

router.post("/message", async (req, res, next) => {
  try {
    if (!databaseReady()) {
      return res.status(503).json({ message: "MongoDB is not connected." });
    }

    const message = String(req.body?.message || "").trim();
    const conversationId = req.body?.conversationId;

    if (!message || message.length > 4000) {
      return res.status(400).json({
        message: "Enter a message containing 1 to 4,000 characters."
      });
    }

    let conversation;

    if (conversationId) {
      if (!mongoose.Types.ObjectId.isValid(conversationId)) {
        return res.status(400).json({ message: "Invalid conversation ID." });
      }

      conversation = await Conversation.findOne({
        _id: conversationId,
        ownerId: req.user.sub
      });

      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found." });
      }
    } else {
      conversation = await Conversation.create({
        ownerId: req.user.sub,
        title: message.slice(0, 70),
        messages: []
      });
    }

    conversation.messages.push({
      role: "user",
      content: message
    });

    await conversation.save();

    const context = conversation.messages
      .slice(-12)
      .map(item => ({
        role: item.role,
        content: item.content
      }));

    try {
      const answer = await askOllama(context);

      conversation.messages.push({
        role: "assistant",
        content: answer
      });

      await conversation.save();

      res.json({
        conversationId: conversation._id,
        answer,
        model: process.env.OLLAMA_MODEL || "qwen3:30b",
        mode: "local"
      });
    } catch (error) {
      console.error("Local AI request failed:", error.message);

      res.status(503).json({
        conversationId: conversation._id,
        message: "The local AI model is unavailable or timed out. Your message was saved; please try again."
      });
    }
  } catch (error) {
    next(error);
  }
});

export default router;


const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const app = express();
const conversations = {};

const PORT = process.env.PORT || 3000;

// Initialize Gemini
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "../Frontend")));

// AI chat route
app.post("/api/chat", async (req, res) => {
    try {
        const { message, conversationId } = req.body;

        console.log("MESSAGE RECEIVED:", message);

        if (!message || !message.trim()) {
            return res.status(400).json({
                error: "Message cannot be empty"
            });
        }

        const chatId = conversationId || "default";

        if (!conversations[chatId]) {
            conversations[chatId] = [];
        }

        const history = conversations[chatId];

        history.push({
            role: "user",
            parts: [{ text: message }]
        });

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: history
        });

        const reply = response.text || "I couldn't generate a response.";

        history.push({
            role: "model",
            parts: [{ text: reply }]
        });

        res.json({ reply });

    } catch (error) {
        console.error("GEMINI ERROR:", error);

        res.status(500).json({
            error: error.message || "Unknown Gemini API error"
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Echo AI running on port ${PORT}`);
});

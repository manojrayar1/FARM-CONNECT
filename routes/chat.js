
const router = require("express").Router();

router.post("/", async (req, res) => {
  const messages = req.body.messages;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({
      error: "A messages array is required."
    });
  }

  const safeMessages = messages
    .slice(-12)
    .filter(message =>
      message &&
      ["user", "assistant"].includes(message.role) &&
      typeof message.content === "string" &&
      message.content.trim().length > 0 &&
      message.content.length <= 2000
    );

  if (!safeMessages.length) {
    return res.status(400).json({
      error: "No valid chat messages were provided."
    });
  }

  if (!process.env.XAI_API_KEY) {
    return res.status(503).json({
      error: "AI chat is not configured yet. Add your xAI API key to the backend .env file."
    });
  }

  try {
    const response = await fetch("https://api.x.ai/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.XAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.XAI_MODEL || "grok-4.7",
        store: false,
        input: [
          {
            role: "system",
            content:
              "You are FarmConnect's agriculture assistant. Give practical, cautious general farming information. Do not invent pesticide doses or recommend unsafe chemical use. Encourage farmers to consult local agricultural experts and product labels for treatment decisions."
          },
          ...safeMessages
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("xAI API error:", data);
      return res.status(502).json({
        error: "The AI provider could not answer right now. Please try again later."
      });
    }

    const reply = (data.output || [])
      .filter(item => item.type === "message")
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n")
      .trim();

    if (!reply) {
      return res.status(502).json({
        error: "The AI provider returned an empty answer."
      });
    }

    return res.json({ reply });

  } catch (error) {
    console.error("Chat provider connection error:", error.message);

    return res.status(502).json({
      error: "Could not connect to the AI provider."
    });
  }
});

module.exports = router;

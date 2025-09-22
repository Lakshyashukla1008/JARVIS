import express from "express";
import cors from "cors";
import dotenv from "dotenv";


dotenv.config();

if (!process.env.GEMINI_API_KEY) {
  console.error("❌ GEMINI_API_KEY is missing in .env file");
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Test Route
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Serve static frontend
app.use(express.static(path.join(__dirname, "../Frontend")));




// 💬 Chat Route
app.post("/chat", async (req, res) => {
  const userMessage = req.body.message;

  if (!userMessage) {
    return res.status(400).json({ reply: "⚠️ Message is empty!" });
  }
  
  try {
    // Call Gemini API (using API key in headers, safer)
    const apiRes = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: userMessage }] }]
        })
      }
    );


    if (!apiRes.ok) {
      return res.status(500).json({ reply: "❌ Gemini API Error: " + apiRes.statusText });
    }

    const data = await apiRes.json();

    // Extract AI reply
    const aiReply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "⚠️ Gemini gave an empty reply.";

    res.json({ reply: aiReply });

  }
  catch (error) {
    console.error("Gemini API call failed:", error);
    res.status(500).json({ reply: "⚠️ Sorry, something went wrong on the server." });
  }

});

// 🔧 Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running at http://127.0.0.1:${PORT}`));


// app.use("/youtube", (req, res) => {
//   res.redirect("https://www.youtube.com");
// });
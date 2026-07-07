import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import axios from 'axios';
import { GoogleGenerativeAI } from '@google/generative-ai';

cmd({
  pattern: "gemini",
  alias: ["vision"],
  desc: "Gemini AI chat",
  category: "ai",
  react: "🌟",
}, async (m, Matrix) => {
  const text = m.text || '';

  const apiKey = config.GEMINI_KEY;
  const genAI = new GoogleGenerativeAI(apiKey);

  if (!m.quoted || m.quoted.mtype !== 'imageMessage') {
    return m.reply(`*Send/Reply with an Image*`);
  }

  m.reply("Please wait...");

  try {
    const prompt = text;
    const media = await m.quoted.download();

    const imagePart = {
      inlineData: {
        data: Buffer.from(media).toString("base64"),
        mimeType: "image/png",
      },
    };

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
    const result = await model.generateContent([prompt, imagePart]);
    const response = result.response;

    const textResponse = await response.text();
    m.reply(`${textResponse}`);
  } catch (error) {
    console.error('Error in Gemini Pro Vision:', error);
    m.reply(`An error occurred: ${error.message}`);
    await m.React("❌");
  }
});

import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import nodeFetch from 'node-fetch';

cmd({
  pattern: "flirt",
  alias: [],
  desc: "Send a flirt message",
  category: "fun",
  react: "💖",
}, async (m, Matrix) => {
  try {
    const apiKey = 'shizo';

    const response = await nodeFetch(`https://shizoapi.onrender.com/api/texts/flirt?apikey=${apiKey}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch flirt message: ${await response.text()}`);
    }

    const json = await response.json();
    const result = json.result;
    await Matrix.sendMessage(m.from, { text: result, mentions: [m.sender] }, { quoted: m });
  } catch (error) {
    console.error('Error fetching flirt message:', error);
    await Matrix.sendMessage(m.from, { text: "Failed to retrieve flirt message. Please try again later." });
  }
});

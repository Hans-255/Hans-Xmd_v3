import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "flux",
  alias: [],
  desc: "AI image generation",
  category: "ai",
  react: "🎨",
}, async (m, sock) => {
  const text = m.text || '';

  if (!text) return sock.sendMessage(m.from, { text: '❌ *Please provide a prompt for Flux image generation.*' }, { quoted: m });

  try {
    await m.React('🎨');

    const apiUrl = `https://apis.davidcyriltech.my.id/flux?prompt=${encodeURIComponent(text)}`;
    await sock.sendMessage(m.from, {
      image: { url: apiUrl },
      caption: `👨‍💻 *Flux Image Generator*\n\n📦 *Prompt:* ${text}\n> ◆ ║ᴘᴏᴡᴇʀᴇᴅ ʙʏ ʜᴀɴsᴛᴢ*`
    }, { quoted: m });

  } catch (error) {
    console.error('Error in Flux command:', error);
    sock.sendMessage(m.from, { text: `❌ *An error occurred!*\n\n> ${error.message}` }, { quoted: m });
  }
});

import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import axios from 'axios';

cmd({
  pattern: "chatbot",
  alias: [],
  desc: "Toggle chatbot",
  category: "ai",
  react: "🤖",
}, async (m, Matrix) => {
  const botNumber = await Matrix.decodeJid(Matrix.user.id);
  const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);
  const text = m.text || '';

  if (text === 'on' || text === 'off') {
    if (!isCreator) return m.reply("*Only admin*");

    let responseMessage;
    if (text === 'on') {
      config.CHATBOT = true;
      responseMessage = "Chatbot has been enabled.";
    } else {
      config.CHATBOT = false;
      responseMessage = "Chatbot has been disabled.";
    }

    try {
      await Matrix.sendMessage(m.from, { text: responseMessage }, { quoted: m });
    } catch (error) {
      console.error("Error processing your request:", error);
      await Matrix.sendMessage(m.from, { text: 'Error processing your request.' }, { quoted: m });
    }
    return;
  }

  if (!text) {
    await Matrix.sendMessage(m.from, { text: "Usage:\n- `chatbot on`: Enable Chatbot\n- `chatbot off`: Disable Chatbot" }, { quoted: m });
    return;
  }

  // Chatbot response when enabled
  if (config.CHATBOT) {
    const mek = m;
    if (!mek.message || mek.key.fromMe) return;

    const from = mek.key.remoteJid;
    const sender = mek.key.participant || from;
    const isGroup = from.endsWith('@g.us');
    const isChannel = from.endsWith('@broadcast');

    if (isChannel) return;

    const msgText = mek.body || '';

    if (isGroup) {
      const mentionedJid = mek.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
      const isMentioned = mentionedJid.includes(botNumber);
      const isQuoted = mek.message?.extendedTextMessage?.contextInfo?.participant === botNumber;
      const isReplied = mek.message?.extendedTextMessage?.contextInfo?.stanzaId && isQuoted;

      if (!isMentioned && !isReplied) return;
    }

    if (!global.userChats) global.userChats = {};
    if (!global.userChats[sender]) global.userChats[sender] = [];

    global.userChats[sender].push(`User: ${msgText}`);

    if (global.userChats[sender].length > 15) {
      global.userChats[sender].shift();
    }

    const userHistory = global.userChats[sender].join("\n");

    const prompt = `
You are ʜᴀɴs-xᴍᴅ_ᴠ2, a friendly WhatsApp bot.

### Conversation History:
${userHistory}
    `;

    try {
      const { data } = await axios.get("https://mannoffc-x.hf.space/ai/logic", {
        params: { "q": msgText, "logic": prompt }
      });

      const botResponse = data.result;

      global.userChats[sender].push(`Bot: ${botResponse}`);

      await Matrix.sendMessage(from, { text: botResponse }, { quoted: mek });
    } catch (error) {
      console.error('Error in chatbot response:', error);
      await Matrix.sendMessage(m.from, { text: 'Error processing your request.' }, { quoted: m });
    }
  }
});

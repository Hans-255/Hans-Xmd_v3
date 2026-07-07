import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "autotyping",
  alias: [],
  desc: "Toggle auto typing",
  category: "owner",
  react: "✍️",
}, async (m, Matrix) => {
  const botNumber = await Matrix.decodeJid(Matrix.user.id);
  const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);
  const text = m.text || '';

  if (!isCreator) return m.reply("*📛 THIS IS AN OWNER COMMAND*");
  let responseMessage;

  if (text === 'on') {
    config.AUTO_TYPING = true;
    responseMessage = "Auto-Typing has been enabled.";
  } else if (text === 'off') {
    config.AUTO_TYPING = false;
    responseMessage = "Auto-Typing has been disabled.";
  } else {
    responseMessage = "Usage:\n- `autotyping on`: Enable Auto-Typing\n- `autotyping off`: Disable Auto-Typing";
  }

  try {
    await Matrix.sendMessage(m.from, { text: responseMessage }, { quoted: m });
  } catch (error) {
    console.error("Error processing your request:", error);
    await Matrix.sendMessage(m.from, { text: 'Error processing your request.' }, { quoted: m });
  }
});

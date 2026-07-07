import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "alwaysonline",
  alias: [],
  desc: "Toggle always online",
  category: "owner",
  react: "🌐",
}, async (m, Matrix) => {
  const botNumber = await Matrix.decodeJid(Matrix.user.id);
  const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);
  const text = m.text || '';

  if (!isCreator) return m.reply("*Only adamin*");
  let responseMessage;

  if (text === 'on') {
    config.ALWAYS_ONLINE = true;
    responseMessage = "Always Online has been enabled.";
  } else if (text === 'off') {
    config.ALWAYS_ONLINE = false;
    responseMessage = "Always Online has been disabled.";
  } else {
    responseMessage = "Usage:\n- `alwaysonline on`: Enable Always Online\n- `alwaysonline off`: Disable Always Online";
  }

  try {
    await Matrix.sendMessage(m.from, { text: responseMessage }, { quoted: m });
  } catch (error) {
    console.error("Error processing your request:", error);
    await Matrix.sendMessage(m.from, { text: 'Error processing your request.' }, { quoted: m });
  }
});

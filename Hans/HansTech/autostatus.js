import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "autostatus",
  alias: ["autosview", "autostatusview"],
  desc: "Toggle auto status view",
  category: "owner",
  react: "👀",
}, async (m, Matrix) => {
  const botNumber = await Matrix.decodeJid(Matrix.user.id);
  const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);
  const prefix = config.PREFIX;
  const text = m.text || '';

  if (!isCreator) return m.reply("*📛 THIS IS AN OWNER COMMAND*");
  let responseMessage;

  if (text === 'on') {
    config.AUTO_STATUS_SEEN = true;
    responseMessage = "AUTO STATUS SEEN has been enabled.";
  } else if (text === 'off') {
    config.AUTO_STATUS_SEEN = false;
    responseMessage = "AUTO STATUS SEEN has been disabled.";
  } else {
    responseMessage = `Usage:\n- *${prefix}autostatus ON:* Enable AUTO STATUS VIEW\n- *${prefix}autostatus off:* Disable AUTO STATUS SEEN`;
  }

  try {
    await Matrix.sendMessage(m.from, { text: responseMessage }, { quoted: m });
  } catch (error) {
    console.error("Error processing your request:", error);
    await Matrix.sendMessage(m.from, { text: 'Error processing your request.' }, { quoted: m });
  }
});

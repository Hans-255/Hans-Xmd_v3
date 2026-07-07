import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "anticall",
  alias: [],
  desc: "Toggle anti-call",
  category: "owner",
  react: "📵",
}, async (m, Matrix) => {
  const botNumber = await Matrix.decodeJid(Matrix.user.id);
  const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);
  const text = m.text || '';

  if (!isCreator) return m.reply("*Only admin*");
  let responseMessage;

  if (text === 'on') {
    config.REJECT_CALL = true;
    responseMessage = "Anti-Call has been enabled.";
  } else if (text === 'off') {
    config.REJECT_CALL = false;
    responseMessage = "Anti-Call has been disabled.";
  } else {
    responseMessage = "Usage:\n- `anticall on`: Enable Anti-Call\n- `anticall off`: Disable Anti-Call";
  }

  try {
    await Matrix.sendMessage(m.from, { text: responseMessage }, { quoted: m });
  } catch (error) {
    console.error("Error processing your request:", error);
    await Matrix.sendMessage(m.from, { text: 'Error processing your request.' }, { quoted: m });
  }
});

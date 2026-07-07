import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "setprefix",
  alias: [],
  desc: "Set bot prefix",
  category: "owner",
  react: "⌨️",
}, async (m, Matrix) => {
  const botNumber = await Matrix.decodeJid(Matrix.user.id);
  const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);
  const text = m.text || '';

  if (!isCreator) {
    await Matrix.sendMessage(m.from, { text: "*📛 THIS IS AN OWNER COMMAND*" }, { quoted: m });
    return;
  }

  if (text) {
    config.PREFIX = text;
    m.reply(`Prefix has been changed to '${text}'.`);
  } else {
    m.reply("Please specify a new prefix.");
  }
});

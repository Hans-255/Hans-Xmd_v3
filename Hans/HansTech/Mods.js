import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "mode",
  alias: [],
  desc: "Toggle bot mode",
  category: "owner",
  react: "🛠️",
}, async (m, Matrix) => {
  const botNumber = await Matrix.decodeJid(Matrix.user.id);
  const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);
  const text = m.text || '';

  if (!isCreator) {
    await Matrix.sendMessage(m.from, { text: "*📛 THIS IS AN OWNER COMMAND*" }, { quoted: m });
    return;
  }

  if (['public', 'private'].includes(text)) {
    if (text === 'public') {
      Matrix.public = true;
      config.MODE = "public";
      m.reply('Mode has been changed to public.');
    } else if (text === 'private') {
      Matrix.public = false;
      config.MODE = "private";
      m.reply('Mode has been changed to private.');
    }
  } else {
    m.reply("Invalid mode. Please use 'public' or 'private'.");
  }
});

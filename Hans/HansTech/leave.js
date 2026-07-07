import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "leave",
  alias: ["exit", "left"],
  desc: "Bot leaves group",
  category: "owner",
  react: "👋",
}, async (m, gss) => {
  try {
    const botNumber = await gss.decodeJid(gss.user.id);
    const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);

    if (!m.isGroup) return m.reply("*📛 THIS COMMAND CAN ONLY BE USED IN GROUPS*");

    if (!isCreator) return m.reply("*📛 THIS IS AN OWNER COMMAND*");

    await gss.groupLeave(m.from);
  } catch (error) {
    console.error('Error:', error);
  }
});

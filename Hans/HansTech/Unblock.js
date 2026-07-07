import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "unblock",
  alias: [],
  desc: "Unblock a user",
  category: "owner",
  react: "✅",
}, async (m, gss) => {
  try {
    const botNumber = await gss.decodeJid(gss.user.id);
    const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);
    const text = m.text || '';

    if (!isCreator) return m.reply("*📛 THIS IS AN OWNER COMMAND*");

    let users = m.mentionedJid[0] ? m.mentionedJid[0] : m.quoted ? m.quoted.sender : text.replace(/[^0-9]/g, '') + '@s.whatsapp.net';

    await gss.updateBlockStatus(users, 'unblock')
      .then((res) => m.reply(`Unblocked ${users.split('@')[0]} successfully.`))
      .catch((err) => m.reply(`Failed to unblock user: ${err}`));
  } catch (error) {
    console.error('Error:', error);
    m.reply('An error occurred while processing the command.');
  }
});

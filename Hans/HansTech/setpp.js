import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import pkg from '@whiskeysockets/baileys';
const { downloadMediaMessage } = pkg;

cmd({
  pattern: "setpp",
  alias: [],
  desc: "Set bot profile picture",
  category: "owner",
  react: "👤",
}, async (m, gss) => {
  try {
    const botNumber = await gss.decodeJid(gss.user.id);
    const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);

    if (!isCreator) {
      return m.reply("*📛 THIS IS ONLY HANS-XMD OWNER*");
    }

    if (!m.quoted || !m.quoted.message.imageMessage) {
      return m.reply('✳️ Reply to an *image* with the command to set your profile picture.');
    }

    const buffer = await downloadMediaMessage(
      m.quoted,
      'buffer',
      {},
      { logger: console, reuploadRequest: gss.updateMediaMessage }
    );

    await gss.updateProfilePicture(m.sender, buffer);
    await m.reply("✅ Profile picture updated successfully. Keep Using Hans-Xmd");
  } catch (error) {
    console.error('Error setting profile picture:', error);
    m.reply('❌ Failed to update profile picture.');
  }
});

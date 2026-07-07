import config from '../../config.cjs';
import { downloadMediaMessage } from '@whiskeysockets/baileys';

const setProfilePicture = async (m, gss) => {
  try {
    const botNumber = await gss.decodeJid(gss.user.id);
    const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);
    const prefix = config.PREFIX;
    const cmd = m.body.startsWith(prefix) ? m.body.slice(prefix.length).split(' ')[0].toLowerCase() : '';
    const text = m.body.slice(prefix.length + cmd.length).trim();

    const validCommands = ['setpp'];

    if (validCommands.includes(cmd)) {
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
    }
  } catch (error) {
    console.error('Error setting profile picture:', error);
    m.reply('❌ Failed to update profile picture.');
  }
};

export default setProfilePicture;

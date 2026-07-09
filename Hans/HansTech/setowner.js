import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: 'setowner',
  alias: ['setownernumber'],
  desc: "Change the bot owner's number (owner only)",
  category: 'owner',
  react: '👤',
}, async (m, Matrix) => {
  const botNumber = await Matrix.decodeJid(Matrix.user.id);
  const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);
  if (!isCreator) {
    return m.reply('*📛 THIS IS AN OWNER COMMAND*');
  }
  const text = (m.text || '').replace(/\D/g, '');
  if (!text) return m.reply('Please provide the new owner number, e.g. `.setowner 255700000000`.');
  config.OWNER_NUMBER = text;
  m.reply(`✅ Owner number updated to *${text}*.`);
});

cmd({
  pattern: 'setownername',
  alias: [],
  desc: "Change the bot owner's display name (owner only)",
  category: 'owner',
  react: '📝',
}, async (m, Matrix) => {
  const botNumber = await Matrix.decodeJid(Matrix.user.id);
  const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);
  if (!isCreator) {
    return m.reply('*📛 THIS IS AN OWNER COMMAND*');
  }
  const text = m.text || '';
  if (!text) return m.reply('Please provide the new owner name, e.g. `.setownername Hans`.');
  config.OWNER_NAME = text;
  m.reply(`✅ Owner name updated to *${text}*.`);
});

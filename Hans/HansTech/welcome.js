import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: 'welcome',
  alias: [],
  desc: 'Toggle welcome/goodbye messages',
  category: 'group',
  react: '🎉',
}, async (m, Matrix) => {
  if (!m.isGroup) return m.reply('*Group command only*');
  const groupMetadata = await Matrix.groupMetadata(m.from);
  const participants = groupMetadata.participants;
  const botNumber = await Matrix.decodeJid(Matrix.user.id);
  const botAdmin = participants.find(p => p.id === botNumber)?.admin;
  const senderAdmin = participants.find(p => p.id === m.sender)?.admin;
  if (!botAdmin) return m.reply('*I am not an admin in this group*');
  if (!senderAdmin) return m.reply('*You need to be an admin to use this command*');
  const prefix = /^[\\/!#.]/gi.test(m.body) ? m.body.match(/^[\\/!#.]/gi)[0] : config.PREFIX;
  const text = m.body.slice(prefix.length + 'welcome'.length).trim();
  let responseMessage;
  if (text === 'on') { config.WELCOME = true; responseMessage = '✅ WELCOME & LEFT messages enabled.'; }
  else if (text === 'off') { config.WELCOME = false; responseMessage = '✅ WELCOME & LEFT messages disabled.'; }
  else { responseMessage = 'Usage:\n- `welcome on`: Enable\n- `welcome off`: Disable'; }
  try {
    await Matrix.sendMessage(m.from, { text: responseMessage }, { quoted: m });
  } catch (error) {
    console.error('Error welcome cmd:', error);
    await Matrix.sendMessage(m.from, { text: 'Error processing your request.' }, { quoted: m });
  }
});

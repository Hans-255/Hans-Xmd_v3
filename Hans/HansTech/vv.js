import { cmd } from '../../lib/commandRegistry.js';
import pkg from '@whiskeysockets/baileys';
const { downloadMediaMessage } = pkg;
import config from '../../config.js';

cmd({
  pattern: 'vv',
  alias: ['vv2', 'vv3'],
  desc: 'View once message unlocker',
  category: 'main',
  react: '👁️',
}, async (m, Matrix) => {
  const botNumber = Matrix.user.id.split(':')[0] + '@s.whatsapp.net';
  const ownerNumber = config.OWNER_NUMBER + '@s.whatsapp.net';
  const prefix = /^[\\/!#.]/gi.test(m.body) ? m.body.match(/^[\\/!#.]/gi)[0] : config.PREFIX;
  const cmd = m.body.startsWith(prefix) ? m.body.slice(prefix.length).split(' ')[0].toLowerCase() : '';
  const isOwner = m.sender === ownerNumber;
  const isBot = m.sender === botNumber;

  if (!m.quoted) return m.reply('*Reply to a View Once message!*');
  let msg = m.quoted.message;
  if (msg.viewOnceMessageV2) msg = msg.viewOnceMessageV2.message;
  else if (msg.viewOnceMessage) msg = msg.viewOnceMessage.message;
  if (!msg) return m.reply('*This is not a View Once message!*');
  if (['vv2', 'vv3'].includes(cmd) && !isOwner && !isBot) return m.reply('*Only the owner or bot can use this command!*');
  if (cmd === 'vv' && !isOwner && !isBot) return m.reply('*Only the owner or bot can use this command to send media!*');

  try {
    const buffer = await downloadMediaMessage({ message: msg }, 'buffer', {});
    const type = Object.keys(msg)[0];
    if (type.includes('image')) {
      await Matrix.sendMessage(m.from, { image: buffer, caption: '✅ View Once Image' }, { quoted: m });
    } else if (type.includes('video')) {
      await Matrix.sendMessage(m.from, { video: buffer, caption: '✅ View Once Video' }, { quoted: m });
    } else {
      m.reply('*Unsupported media type!*');
    }
  } catch (e) {
    console.error('vv error:', e);
    m.reply('❌ Failed to unlock view once: ' + e.message);
  }
});

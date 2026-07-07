import { cmd } from '../../lib/commandRegistry.js';
import axios from 'axios';
import config from '../../config.js';

cmd({
  pattern: 'qc',
  alias: ['quote'],
  desc: 'Create a quote card',
  category: 'fun',
  react: '💬',
}, async (m, gss) => {
  try {
    const prefix = /^[\\/!#.]/gi.test(m.body) ? m.body.match(/^[\\/!#.]/gi)[0] : config.PREFIX;
    const text = m.body.slice(prefix.length + 'qc'.length).trim();
    if (!text) return m.reply('Please provide text for the quote.');
    if (text.length > 30) return m.reply('Please provide text with a maximum of 30 characters.');

    let profilePicture;
    try {
      profilePicture = await gss.profilePictureUrl(m.quoted ? m.quoted.sender : m.sender, 'image');
    } catch {
      profilePicture = 'https://srv.neoxr.tk/files/z8hI5T.jpg';
    }

    const quoteObject = {
      type: 'quote',
      format: 'png',
      backgroundColor: '#1F2A3B',
      width: 512,
      height: 256,
      scale: 2,
      messages: [{
        entities: [],
        avatar: true,
        from: {
          id: 1,
          name: m.pushName || 'User',
          photo: { url: profilePicture },
        },
        text,
        replyMessage: {},
      }],
    };

    const response = await axios.post('https://bot.lyo.su/quote/generate', quoteObject, { responseType: 'arraybuffer' });
    const imageBuffer = Buffer.from(response.data, 'binary');
    await gss.sendMessage(m.from, { image: imageBuffer, caption: `> *${text}*` }, { quoted: m });
  } catch (e) {
    console.error('qc error:', e);
    m.reply('❌ Error: ' + e.message);
  }
});

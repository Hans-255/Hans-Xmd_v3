import { cmd, commands } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import moment from 'moment-timezone';

const IMG = 'https://files.catbox.moe/1mdmlu.jpg';
const AUDIO_URL = 'https://files.catbox.moe/bo0aab.mp3';
const NEWSLETTER_CTX = {
  forwardingScore: 5,
  isForwarded: true,
  forwardedNewsletterMessageInfo: {
    newsletterName: 'Hans-Xmd',
    newsletterJid: '120363352087070233@newsletter',
  },
};

cmd({
  pattern: 'menu',
  alias: ['help', 'allmenu', 'commandlist'],
  desc: 'Show all bot commands',
  category: 'main',
  react: '🔥',
}, async (m, sock) => {
  try {
    let total = 0;
    const grouped = {};

    for (const c of commands) {
      if (!c.pattern || !c.category || c.category === 'system') continue;
      total++;
      if (!grouped[c.category]) grouped[c.category] = [];
      if (!grouped[c.category].includes(c.pattern)) grouped[c.category].push(c.pattern);
    }

    let menuText = '';
    for (const cat in grouped) {
      menuText += `\n📌 *${cat.toUpperCase()}*\n`;
      menuText += grouped[cat].map(c => `> ✦ ${config.PREFIX}${c}`).join('\n') + '\n';
    }

    const time = moment().tz('Africa/Nairobi').format('HH:mm:ss');
    const date = moment().tz('Africa/Nairobi').format('dddd, MMMM Do YYYY');

    const caption = `╭━━《 *ʜᴀɴs-xᴍᴅ ᴠ3* 》━┈⊷
┃✦╭─────────────┈⊷
┃✦│▸ Total Cmds : *${total}*
┃✦│▸ Time : ${time}
┃✦│▸ Date : ${date}
┃✦│▸ Prefix : *${config.PREFIX}*
┃✦│▸ Mode : *${config.MODE}*
┃✦╰─────────────┈⊷
╰━━━━━━━━━━━━━━━━┈⊷
${menuText}
_© ʜᴀɴs-xᴍᴅ — All Commands_`;

    await sock.sendMessage(m.from, {
      image: { url: IMG },
      caption,
      contextInfo: { ...NEWSLETTER_CTX, mentionedJid: [m.sender] },
    }, { quoted: m });

    await sock.sendMessage(m.from, {
      audio: { url: AUDIO_URL },
      mimetype: 'audio/mpeg',
      ptt: false,
      contextInfo: { ...NEWSLETTER_CTX },
    }, { quoted: m });

  } catch (e) {
    console.error('MENU ERROR:', e);
    m.reply('❌ Error generating menu: ' + e.message);
  }
});

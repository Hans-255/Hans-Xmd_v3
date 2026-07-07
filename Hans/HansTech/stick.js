import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import axios from 'axios';

cmd({
  pattern: "sticker2",
  alias: ["cry","kiss","kill","kick","hug","pat","lick","bite","yeet","bully","bonk","wink","poke","nom","slap","smile","wave","awoo","blush","smug","dance","happy","sad","cringe","cuddle","shinobu","handhold","glomp","highfive"],
  desc: "Anime sticker GIFs",
  category: "fun",
  react: "🎭",
}, async (m, gss) => {
  const prefix = config.PREFIX;
  const cmdName = m.body.startsWith(prefix) ? m.body.slice(prefix.length).split(' ')[0].toLowerCase() : '';

  const stickerCommands = ['cry', 'kiss', 'kill', 'kick', 'hug', 'pat', 'lick', 'bite', 'yeet', 'bully', 'bonk', 'wink', 'poke', 'nom', 'slap', 'smile', 'wave', 'awoo', 'blush', 'smug', 'dance', 'happy', 'sad', 'cringe', 'cuddle', 'shinobu', 'handhold', 'glomp', 'highfive'];

  const action = stickerCommands.includes(cmdName) ? cmdName : 'hug';

  const packname = `HANS-TZ`;
  const author = '';

  try {
    const { data } = await axios.get(`https://api.waifu.pics/sfw/${action}`);
    if (data && data.url) {
      gss.sendImageAsSticker(m.from, data.url, m, { packname, author });
    } else {
      m.reply('Error fetching sticker.');
    }
  } catch (error) {
    console.error('Error fetching sticker:', error);
    m.reply('Error fetching sticker.');
  }
});

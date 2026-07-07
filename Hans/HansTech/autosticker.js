import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import fs from 'fs/promises';

cmd({
  pattern: "sticker",
  alias: ["s", "autosticker"],
  desc: "Convert to sticker",
  category: "converter",
  react: "🎭",
}, async (m, gss) => {
  const prefix = config.PREFIX;
  const cmdName = m.body.startsWith(prefix) ? m.body.slice(prefix.length).split(' ')[0].toLowerCase() : '';
  const arg = m.body.slice(prefix.length + cmdName.length).trim();

  const packname = global.packname || "𝑯𝑨𝑵𝑺-𝐓𝐳 𝑻𝑬𝑪𝑯";
  const author = global.author || "🥵💫👿";

  if (cmdName === 'autosticker') {
    if (arg === 'on') {
      config.AUTO_STICKER = true;
      await m.reply('Auto-sticker is now enabled.');
    } else if (arg === 'off') {
      config.AUTO_STICKER = false;
      await m.reply('Auto-sticker is now disabled.');
    } else {
      await m.reply('Usage: /autosticker on|off');
    }
    return;
  }

  // Auto sticker functionality using config
  if (config.AUTO_STICKER && !m.key.fromMe) {
    if (m.type === 'imageMessage') {
      let mediac = await m.download();
      await gss.sendImageAsSticker(m.from, mediac, m, { packname, author });
      console.log(`Auto sticker detected`);
      return;
    } else if (m.type === 'videoMessage' && m.msg.seconds <= 11) {
      let mediac = await m.download();
      await gss.sendVideoAsSticker(m.from, mediac, m, { packname, author });
      return;
    }
  }

  const quoted = m.quoted || {};

  if (!quoted || (quoted.mtype !== 'imageMessage' && quoted.mtype !== 'videoMessage')) {
    return m.reply(`Send/Reply with an image or video to convert into a sticker ${prefix + cmdName}`);
  }

  const media = await quoted.download();
  if (!media) throw new Error('Failed to download media.');

  const filePath = `./${Date.now()}.${quoted.mtype === 'imageMessage' ? 'png' : 'mp4'}`;
  await fs.writeFile(filePath, media);

  if (quoted.mtype === 'imageMessage') {
    const stickerBuffer = await fs.readFile(filePath);
    await gss.sendImageAsSticker(m.from, stickerBuffer, m, { packname, author });
  } else if (quoted.mtype === 'videoMessage') {
    await gss.sendVideoAsSticker(m.from, filePath, m, { packname, author });
  }
});

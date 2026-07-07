import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import fs from 'fs/promises';

cmd({
  pattern: "take",
  alias: [],
  desc: "Steal sticker",
  category: "converter",
  react: "🎭",
}, async (m, gss) => {
  const prefix = config.PREFIX;
  const args = (m.text || '').split(' ');

  const [providedPackname, providedAuthor] = args.join(' ').split('|');

  if (!providedPackname || !providedAuthor) {
    return m.reply('Usage: /take pkgname|author');
  }

  global.packname = providedPackname;
  global.author = providedAuthor;

  const quoted = m.quoted || {};

  if (!['imageMessage', 'videoMessage', 'stickerMessage'].includes(quoted.mtype)) {
    return m.reply(`Send/Reply with an image or video to use ${prefix}take`);
  }

  const mediaBuffer = await quoted.download();
  if (!mediaBuffer) throw new Error('Failed to download media.');

  await gss.sendImageAsSticker(m.from, mediaBuffer, m, { packname: global.packname, author: global.author });
});

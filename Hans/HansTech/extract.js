import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import Tesseract from 'tesseract.js';
import { writeFile, unlink } from 'fs/promises';

cmd({
  pattern: "givetext",
  alias: ["extract"],
  desc: "Extract text from image",
  category: "converter",
  react: "📄",
}, async (m, Matrix) => {
  const args = (m.text || '').split(' ');

  if (!m.quoted || m.quoted.mtype !== 'imageMessage') {
    return m.reply(`Send/Reply with an image to extract text`);
  }

  let lang = 'eng';
  if (args.length > 0 && args[0]) {
    lang = args[0];
  }

  try {
    const media = await m.quoted.download();
    if (!media) throw new Error('Failed to download media.');

    const filePath = `./${Date.now()}.png`;
    await writeFile(filePath, media);

    const { data: { text } } = await Tesseract.recognize(filePath, lang, {
      logger: m => console.log(m)
    });

    const responseMessage = `Extracted Text:\n\n${text}`;
    await Matrix.sendMessage(m.from, { text: responseMessage }, { quoted: m });

    await unlink(filePath);
  } catch (error) {
    console.error("Error extracting text from image:", error);
    await Matrix.sendMessage(m.from, { text: 'Error extracting text from image.' }, { quoted: m });
  }
});

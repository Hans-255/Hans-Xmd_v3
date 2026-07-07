import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import axios from "axios";

cmd({
  pattern: "img",
  alias: ["image", "pic"],
  desc: "Search images",
  category: "search",
  react: "🖼️",
}, async (m, sock) => {
  const prefix = config.PREFIX;
  const text = m.text || '';

  const reply = (msg) =>
    sock.sendMessage(m.from, { text: msg }, { quoted: m });

  if (!text) {
    return reply(
      `*Example:*\n${prefix}img <number> <query>\nExample: ${prefix}img 2 ferrari`
    );
  }

  const [num, ...queryParts] = text.split(" ");
  const query = queryParts.join(" ");
  const numImages = parseInt(num);

  if (isNaN(numImages) || numImages < 1 || numImages > 10) {
    return reply(
      `Please choose a number between 1 and 10.\nExample: ${prefix}img 2 ferrari`
    );
  }

  try {
    await sock.sendMessage(m.from, { react: { text: "🔎", key: m.key } });

    const apiResponse = await axios.get(
      `https://apis.davidcyriltech.my.id/googleimage`,
      {
        params: { query },
      }
    );

    const { success, results } = apiResponse.data;

    if (!success || !results || results.length === 0) {
      return reply(`❌ No images found for "${query}". Try another search.`);
    }

    const maxImages = Math.min(results.length, numImages);
    for (let i = 0; i < maxImages; i++) {
      await sock.sendMessage(
        m.from,
        {
          image: { url: results[i] },
          caption: `📷 *Image Search*\n🔎 *Query:* "${query}"\n📄 *Result:* ${i + 1}/${maxImages}`,
          contextInfo: {
            forwardingScore: 5,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterName: "HANSTZ TECH",
              newsletterJid: "120363352087070233@newsletter",
            },
          },
        },
        { quoted: m }
      );
    }

    await sock.sendMessage(m.from, { react: { text: "✅", key: m.key } });
  } catch (err) {
    console.error("Error in img command:", err);
    reply("❌ *Error fetching images. Try again later.*");
  }
});

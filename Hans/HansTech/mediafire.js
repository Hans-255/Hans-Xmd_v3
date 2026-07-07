import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import axios from 'axios';

cmd({
  pattern: "mediafire",
  alias: [],
  desc: "Download from Mediafire",
  category: "download",
  react: "🔥",
}, async (m, sock) => {
  const prefix = config.PREFIX;
  const text = m.text || '';

  await m.React("🔥");

  if (!text) {
    return sock.sendMessage(m.from, {
      text: `*Example:* ${prefix}mediafire https://www.mediafire.com/file/rmpx6iv7kiboki3/HANSTZ-master+(2).zip/file`
    }, { quoted: m });
  }

  try {
    await m.React('📥');

    const apiUrl = `https://apis.davidcyriltech.my.id/mediafire?url=${encodeURIComponent(text)}`;
    const apiResponse = await axios.get(apiUrl);

    if (apiResponse.data && apiResponse.data.downloadLink) {
      const { fileName, mimeType, downloadLink } = apiResponse.data;

      await sock.sendMessage(m.from, {
        document: { url: downloadLink },
        mimetype: mimeType,
        fileName,
        caption: `📦 *File Name:* ${fileName}\n> ◆ ║ᴘᴏᴡᴇʀᴇᴅ ʙʏ ʜᴀɴsᴛᴢ*`
      }, { quoted: m });

    } else {
      sock.sendMessage(m.from, { text: `❌ *Failed to fetch file details! Please check the MediaFire URL.*` }, { quoted: m });
    }

  } catch (error) {
    console.error('MediaFire Error:', error);
    sock.sendMessage(m.from, {
      text: `❌ *An error occurred while processing your request. Please try again later.*`
    }, { quoted: m });
  }
});

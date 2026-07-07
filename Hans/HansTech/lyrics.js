import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import axios from 'axios';
import pkg from '@whiskeysockets/baileys';
const { prepareWAMessageMedia } = pkg;
const { generateWAMessageFromContent, proto } = pkg;

cmd({
  pattern: "lyrics",
  alias: ["lyric"],
  desc: "Search lyrics",
  category: "search",
  react: "🎵",
}, async (m, Matrix) => {
  const prefix = config.PREFIX;
  const text = m.text || '';

  if (!text) return m.reply(`Hello *_${m.pushName}_,*\n Here's Example Usage: _.lyrics Spectre|Alan Walker._`);

  try {
    await m.React('🕘');
    await m.reply('A moment, *🚀 HANS-XMD_V3* is generating your lyrics request...');

    if (!text.includes('|')) {
      return m.reply('Please provide the song name and artist name separated by a "|", for example: Spectre|Alan Walker.');
    }

    const [title, artist] = text.split('|').map(part => part.trim());

    if (!title || !artist) {
      return m.reply('Both song name and artist name are required. Please provide them in the format: song name|artist name.');
    }

    const apiUrl = `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`;
    const response = await axios.get(apiUrl);
    const result = response.data;

    if (result && result.lyrics) {
      const lyrics = result.lyrics;

      let buttons = [{
          name: "cta_copy",
          buttonParamsJson: JSON.stringify({
            display_text: "📋 ᴄᴏᴘʏ ʟʏʀɪᴄs",
            id: "copy_code",
            copy_code: lyrics
          })
        },
        {
          name: "cta_url",
          buttonParamsJson: JSON.stringify({
            display_text: "Follow Wachannel🌍",
            url: `https://whatsapp.com/channel/0029VajweHxKQuJP6qnjLM31`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "ᴍᴀɪɴ ᴍᴇɴᴜ",
            id: ".menu"
          })
        }
      ];

      let msg = generateWAMessageFromContent(m.from, {
        viewOnceMessage: {
          message: {
            messageContextInfo: {
              deviceListMetadata: {},
              deviceListMetadataVersion: 2
            },
            interactiveMessage: proto.Message.InteractiveMessage.create({
              body: proto.Message.InteractiveMessage.Body.create({
                text: lyrics
              }),
              footer: proto.Message.InteractiveMessage.Footer.create({
                text: "> *© 🚀 HANS-XMD_V3*"
              }),
              header: proto.Message.InteractiveMessage.Header.create({
                title: "",
                subtitle: "",
                hasMediaAttachment: false
              }),
              nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
                buttons: buttons
              })
            })
          }
        }
      }, {});

      await Matrix.relayMessage(msg.key.remoteJid, msg.message, {
        messageId: msg.key.id
      });

      await m.React('✅');
    } else {
      throw new Error('Invalid response from the Lyrics API.');
    }
  } catch (error) {
    console.error('Error getting lyrics:', error.message);
    m.reply('Error getting lyrics.');
    await m.React('❌');
  }
});

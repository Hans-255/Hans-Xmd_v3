import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import fetch from 'node-fetch';

async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  return await res.json();
}

cmd({
  pattern: "play",
  alias: ["song", "yt"],
  desc: "Download YouTube audio",
  category: "download",
  react: "🎶",
}, async (m, sock) => {
  const text = m.text || '';

  if (!text) return m.reply("Please provide a song name to play.");

  try {
    await m.React('🎶');

    let kyuu = await fetchJson(`https://api.agatz.xyz/api/ytsearch?message=${encodeURIComponent(text)}`);
    let songData = kyuu.data[0];

    if (!songData) return m.reply("Song not found. Please try another search.");

    await sock.sendMessage(m.from, {
      text: `🎵 *Playing:* ${songData.title}`,
      contextInfo: {
        forwardingScore: 5,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
          newsletterName: "HansTz",
          newsletterJid: "120363421513037430@newsletter",
        },
        externalAdReply: {
          title: "Music Player",
          body: `Searching for: ${songData.title}`,
          thumbnailUrl: songData.thumbnail || 'https://files.catbox.moe/fhox3r.jpg',
          sourceUrl: global.link || 'https://example.com',
          mediaType: 1,
          renderLargerThumbnail: true,
          thumbnailHeight: 500,
          thumbnailWidth: 500,
        },
      },
    }, { quoted: m });

    let tylor = await fetchJson(`https://api.nexoracle.com/downloader/yt-audio2?apikey=free_key@maher_apis&url=${songData.url}`);
    let audioUrl = tylor.result.audio;

    if (!audioUrl) return m.reply("Unable to fetch audio. Please try again.");

    try {
      await sock.sendMessage(m.from, {
        audio: { url: audioUrl },
        fileName: `${songData.title}.mp3`,
        mimetype: "audio/mpeg",
        contextInfo: {
          forwardingScore: 5,
          isForwarded: true,
          forwardedNewsletterMessageInfo: {
            newsletterName: "Hans-Xmd",
            newsletterJid: "120363421513037430@newsletter",
          },
          externalAdReply: {
            title: songData.title,
            body: `.mp3 audio`,
            thumbnailUrl: songData.thumbnail || 'https://files.catbox.moe/fhox3r.jpg',
            mediaType: 1,
            renderLargerThumbnail: true,
            thumbnailHeight: 500,
            thumbnailWidth: 500,
          },
        },
      }, { quoted: m });
    } catch (audioErr) {
      console.error('Play audio send failed:', audioErr.message);
      m.reply('❌ Found the song but failed to send the audio file. Try again.');
    }

  } catch (error) {
    console.error("Error in play command:", error);
    m.reply("An error occurred while processing your request. Please try again later.");
  }
});

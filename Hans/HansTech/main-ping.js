import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import { exec } from 'child_process';
import speed from 'performance-now';

cmd({
  pattern: "ping",
  alias: ["speed"],
  desc: "Check bot speed",
  category: "main",
  react: "⚡",
}, async (m, conn) => {
  let thumbnail = 'https://www.guruapi.tech/K.jpg';
  let fgg = {
    key: { fromMe: false, participant: `0@s.whatsapp.net`, remoteJid: 'status@broadcast' },
    message: {
      contactMessage: {
        displayName: `HANS_XMD`,
        vcard: `BEGIN:VCARD\nVERSION:3.0\nN:;a,;;;\nFN:'HANS_XMD'\nitem1.TEL;waid=${m.sender.split('@')[0]}:${m.sender.split('@')[0]}\nitem1.X-ABLabel:Ponsel\nEND:VCARD`,
      },
    },
  };
  let pingMsg = await conn.sendMessage(m.from, { text: 'SPEED...' }, { quoted: fgg });

  let timestamp = speed();

  exec('neofetch --stdout', async (error, stdout) => {
    let latency = (speed() - timestamp).toFixed(4);

    await conn.relayMessage(
      m.from,
      {
        protocolMessage: {
          key: pingMsg.key,
          type: 14,
          editedMessage: {
            conversation: `*HANS_XMD:* *${latency} M/s*`,
          },
        },
      },
      {}
    );
  });
});

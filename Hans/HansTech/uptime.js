import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import pkg from '@whiskeysockets/baileys';
const { prepareWAMessageMedia } = pkg;
const { generateWAMessageFromContent, proto } = pkg;

cmd({
  pattern: "alive",
  alias: ["uptime", "hansuptime"],
  desc: "Show bot uptime",
  category: "main",
  react: "🟢",
}, async (m, Matrix) => {
  const uptimeSeconds = process.uptime();
  const days = Math.floor(uptimeSeconds / (24 * 3600));
  const hours = Math.floor((uptimeSeconds % (24 * 3600)) / 3600);
  const minutes = Math.floor((uptimeSeconds % 3600) / 60);
  const seconds = Math.floor(uptimeSeconds % 60);

  const prefix = config.PREFIX;

  const uptimeMessage = `
╔═══════════╗
┇ *${days} Day*
┇ *${hours} Hour*
┇ *${minutes} Minute*
┇ *${seconds} Second*
╚═══════════╝
`;

  const buttons = [
    {
      "name": "quick_reply",
      "buttonParamsJson": JSON.stringify({
        display_text: "Ping🚀",
        id: `${prefix}ping`
      })
    }
  ];

  const msg = generateWAMessageFromContent(m.from, {
    viewOnceMessage: {
      message: {
        messageContextInfo: {
          deviceListMetadata: {},
          deviceListMetadataVersion: 2
        },
        interactiveMessage: proto.Message.InteractiveMessage.create({
          body: proto.Message.InteractiveMessage.Body.create({
            text: uptimeMessage
          }),
          footer: proto.Message.InteractiveMessage.Footer.create({
            text: "© HansTz"
          }),
          header: proto.Message.InteractiveMessage.Header.create({
            title: "",
            gifPlayback: true,
            subtitle: "",
            hasMediaAttachment: false
          }),
          nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
            buttons
          }),
          contextInfo: {
            mentionedJid: [m.sender],
            forwardingScore: 999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: '120363421513037430@newsletter',
              newsletterName: "HansTz - Hans-Xmd",
              serverMessageId: 143
            }
          }
        }),
      },
    },
  }, {});

  await Matrix.relayMessage(msg.key.remoteJid, msg.message, {
    messageId: msg.key.id
  });
});

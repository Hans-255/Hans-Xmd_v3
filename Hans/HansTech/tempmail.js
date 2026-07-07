import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import pkg from '@whiskeysockets/baileys';
const { generateWAMessageFromContent, proto } = pkg;
import fetch from 'node-fetch';

cmd({
  pattern: "tempmail",
  alias: ["tmpmail"],
  desc: "Generate temp email",
  category: "main",
  react: "📧",
}, async (m, Matrix) => {
  const text = m.text || '';

  let selectedListId;
  const selectedButtonId = m?.message?.templateButtonReplyMessage?.selectedId;
  const interactiveResponseMessage = m?.message?.interactiveResponseMessage;

  if (interactiveResponseMessage) {
    const paramsJson = interactiveResponseMessage.nativeFlowResponseMessage?.paramsJson;
    if (paramsJson) {
      const params = JSON.parse(paramsJson);
      selectedListId = params.id;
    }
  }

  const selectedId = selectedListId || selectedButtonId;

  try {
    await m.React("🕘");

    const genResponse = await fetch('https://tempmail.apinepdev.workers.dev/api/gen');
    const genData = await genResponse.json();

    if (!genData.email) {
      m.reply('Failed to generate temporary email.');
      await m.React("❌");
      return;
    }

    const tempEmail = genData.email;

    const buttons = [
      {
        "name": "cta_copy",
        "buttonParamsJson": JSON.stringify({
          "display_text": "Copy Email",
          "id": "copy_email",
          "copy_code": tempEmail
        })
      },
      {
        "name": "quick_reply",
        "buttonParamsJson": JSON.stringify({
          "display_text": "Check Inbox",
          "id": `check_inbox_${tempEmail}`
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
              text: `Generated Temporary Email: ${tempEmail}`
            }),
            footer: proto.Message.InteractiveMessage.Footer.create({
              text: "© Powered By 𝑯𝑨𝑵𝑺-𝐓𝐳 𝑻𝑬𝑪𝑯"
            }),
            header: proto.Message.InteractiveMessage.Header.create({
              title: "Temporary Email",
              gifPlayback: true,
              subtitle: "",
              hasMediaAttachment: false
            }),
            nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
              buttons
            }),
            contextInfo: {
              mentionedJid: [m.sender],
              forwardingScore: 9999,
              isForwarded: true,
            }
          }),
        },
      },
    }, {});

    await Matrix.relayMessage(msg.key.remoteJid, msg.message, {
      messageId: msg.key.id
    });
    await m.React("✅");

  } catch (error) {
    console.error("Error processing your request:", error);
    m.reply('Error processing your request.');
    await m.React("❌");
  }
});

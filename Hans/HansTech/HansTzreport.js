import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "bug",
  alias: ["report", "request"],
  desc: "Report a bug",
  category: "main",
  react: "🚩",
}, async (m, gss) => {
  const reportedMessages = {};
  const devlopernumber = '263717087382';
  const prefix = config.PREFIX;
  const text = m.text || '';

  if (!text) return m.reply(`Example: ${prefix}bug hi dev play command is not working`);

  const messageId = m.key.id;

  if (reportedMessages[messageId]) {
    return m.reply("This report has already been forwarded to the owner. Please wait for a response.");
  }

  reportedMessages[messageId] = true;

  const textt = `*| REQUEST/BUG |*`;
  const teks1 = `\n\n*User*: @${m.sender.split("@")[0]}\n*Request/Bug*: ${text}`;
  const teks2 = `\n\n*Hi ${m.pushName}, your request has been forwarded to my Owners hans.*\n*Please wait...*`;

  gss.sendMessage(devlopernumber + "@s.whatsapp.net", {
    text: textt + teks1,
    mentions: [m.sender],
  }, {
    quoted: m,
  });

  m.reply("Tʜᴀɴᴋ ʏᴏᴜ ꜰᴏʀ ʏᴏᴜʀ ʀᴇᴘᴏʀᴛ.");
});

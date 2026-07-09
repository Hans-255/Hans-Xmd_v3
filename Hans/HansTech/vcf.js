import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import fs from "fs";
import path from "path";

cmd({
  pattern: "vcf",
  alias: ["vcard"],
  desc: "Get contact VCF",
  category: "main",
  react: "📇",
}, async (m, gss, sock) => {
  try {
    if (!m.isGroup) {
      return m.reply("*THIS COMMAND CAN ONLY BE USED IN GROUPS!*");
    }

    m.reply("*IN PROCESS..........*");

    const groupMetadata = await gss.groupMetadata(m.from);
    const participants = groupMetadata.participants;

    if (!participants.length) {
      return m.reply("*⚠️ No contacts found in this group*");
    }

    let vcfContent = "";

    participants.forEach((member) => {
      const number = member.id.split("@")[0];
      const name = member.notify || member.name;

      if (name && name !== number) {
        vcfContent += `
BEGIN:VCARD
VERSION:3.0
FN:${name}
TEL;TYPE=CELL:+${number}
END:VCARD`;
      }
    });

    if (!vcfContent.trim()) {
      return m.reply("*⚠️ No valid names found in this group to save.*");
    }

    const vcfPath = path.join("/tmp", `GroupContacts-${m.from}.vcf`);
    fs.writeFileSync(vcfPath, vcfContent.trim(), "utf8");

    await gss.sendMessage(m.from, {
      document: { url: vcfPath },
      mimetype: "text/x-vcard",
      fileName: "Wa_Group_Contacts~By Hans-Xmd"
    });

    const responseText = "*✅ Contact list compiled successfully with names only!*";

    gss.sendMessage(
      m.from,
      {
        text: responseText,
        contextInfo: {
          isForwarded: true,
          forwardedNewsletterMessageInfo: {
            newsletterJid: '120363421513037430@newsletter',
            newsletterName: "𝑯𝑨𝑵𝑺-𝐓𝐳 𝑻𝑬𝑪𝑯",
            serverMessageId: -1,
          },
          forwardingScore: 999,
          externalAdReply: {
            title: "𝑯𝑨𝑵𝑺-𝐓𝐳 𝑻𝑬𝑪𝑯",
            body: "ᴘɪɴɢ sᴘᴇᴇᴅ ᴄᴀʟᴄᴜʟᴀᴛɪᴏɴs",
            thumbnailUrl: 'https://files.catbox.moe/1mdmlu.jpg',
            sourceUrl: 'https://whatsapp.com/channel/0029VasiOoR3bbUw5aV4qB31',
            mediaType: 1,
            renderLargerThumbnail: false,
          },
        },
      },
      { quoted: m }
    );

    m.reply("*✅ Contact list compiled successfully with names only!*");
  } catch (error) {
    console.error("Error in VCF Compilation:", error);
  }
});

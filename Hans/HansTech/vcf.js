import fs from "fs";
import path from "path";
import config from "../../config.cjs";

const vcfCompiler = async (m, gss, sock) => {
  try {
    const cmd = m.body.toLowerCase().trim();
    if (!cmd.startsWith(config.PREFIX)) return;

    const command = cmd.slice(config.PREFIX.length).trim();
    if (command !== "vcf") return;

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

      // Only save if there's a visible name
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

    sock.sendMessage(
      m.from,
      {
        text: responseText,
        contextInfo: {
          isForwarded: true,
          forwardedNewsletterMessageInfo: {
            newsletterJid: '120363352087070233@newsletter',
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
    // Error message muted
  }
};

export default vcfCompiler;

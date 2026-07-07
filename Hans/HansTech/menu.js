import config from '../../config.cjs';

const menu = async (m, sock) => {
  const prefix = config.PREFIX;
  const cmd = m.body.startsWith(prefix) ? m.body.slice(prefix.length).split(' ')[0].toLowerCase() : '';
  const text = m.body.slice(prefix.length + cmd.length).trim();

  if (cmd === "menu") {
    const start = new Date().getTime();
    await m.React('♻️');
    const end = new Date().getTime();
    const responseTime = (end - start) / 1000;

    // Set fallback image if profile picture is not found
    let profilePictureUrl = 'https://files.catbox.moe/1mdmlu.jpg';
    try {
      const pp = await sock.profilePictureUrl(m.sender, 'image');
      if (pp && pp !== '') {
        profilePictureUrl = pp;
      }
    } catch (error) {
      console.error("No profile picture found, using emergency image.");
    }

    const menuText = `
━━━━〔  HANS-XMD BOT 〕━━━━━━
> 🤖┃*ʙᴏᴛ ɴᴀᴍᴇ* : Hans-Xmd
> 🚀┃*ᴠᴇʀꜱɪᴏɴ*  : 3.0.0    
> ⚙️┃*ᴍᴏᴅᴇ:* ${config.MODE}
> 🎯┃*ᴘʀᴇꜰɪx:* ${config.PREFIX}
────────────────────

> *HANS-XMD COMMANDS*
_This section will guide you on how to interact with me!_

────────────────────
> ➤┃              ⚙️ SYSTEM ⚙️
────────────────────
> ➤┃ 𝙿𝚒𝚗𝚐
> ➤┃ 𝙰𝚕𝚒𝚟𝚎
> ➤┃ 𝙾𝚠𝚗𝚎𝚛
> ➤┃ 𝙼𝚎𝚗𝚞
────────────────────
> ➤┃             💫 OWNER LIST 💫
────────────────────
> ➤┃ 𝙹𝚘𝚒𝚗
> ➤┃ 𝙻𝚎𝚊𝚟𝚎
> ➤┃ 𝙱𝚕𝚘𝚌𝚔 
> ➤┃ 𝚄𝚗𝚋𝚕𝚘𝚌𝚔
> ➤┃ 𝚂𝚎𝚝𝚙𝚙𝚋𝚘𝚝
> ➤┃ autoblock
> ➤┃ autobio
> ➤┃ autoreact
> ➤┃ chatbot
> ➤┃ autolikestatus
> ➤┃ 𝙰𝚗𝚝𝚒𝚌𝚊𝚕𝚕
> ➤┃ 𝚂𝚎𝚝𝚜𝚝𝚊𝚝𝚞𝚜
> ➤┃ 𝚂𝚎𝚝𝚗𝚊𝚖𝚎𝚋𝚘𝚝
> ➤┃ 𝙰𝚞𝚝𝚘𝚃𝚢𝚙𝚒𝚗𝚐
> ➤┃ 𝙰𝚕𝚠𝚊𝚢𝚜𝙾𝚗𝚕𝚒𝚗𝚎
> ➤┃ 𝙰𝚞𝚝𝚘𝚁𝚎𝚊𝚍
> ➤┃ 𝚊𝚞𝚝𝚘𝚜𝚟𝚒𝚎𝚠
────────────────────
> ➤┃               🤖 GPT LIST 🤖
────────────────────
> ➤┃ gpt
────────────────────
> ➤┃CONVERTER 
────────────────────
> ➤┃ tomp3
> ➤┃ base
> ➤┃ nightcore
> ➤┃ fast
> ➤┃ slow
> ➤┃ 𝙴𝙼𝙾𝙹𝙸𝙼𝙸𝚇
> ➤┃ 𝙼𝙿3
────────────────────
> ➤┃             ♻️ GROUP MENU♻️   
────────────────────
> ➤┃ 𝙻𝚒𝚗𝚔𝙶𝚛𝚘𝚞𝚙
> ➤┃ 𝚂𝚎𝚝𝚙𝚙𝚐𝚌
> ➤┃ 𝚂𝚎𝚝𝚗𝚊𝚖𝚎
> ➤┃ antilink on
> ➤┃ antilink off
> ➤┃ welcome on
> ➤┃ welcome off
> ➤┃ 𝚂𝚎𝚝𝚍𝚎𝚜𝚌
> ➤┃ 𝙶𝚛𝚘𝚞𝚙
> ➤┃ 𝙶𝚌𝚜𝚎𝚝𝚝𝚒𝚗𝚐
> ➤┃ 𝚆𝚎𝚕𝚌𝚘𝚖𝚎
> ➤┃ 𝙰𝚍𝚍
> ➤┃ 𝙺𝚒𝚌𝚔
> ➤┃ 𝙷𝚒𝚍𝚎𝚃𝚊𝚐
> ➤┃ 𝚃𝚊𝚐𝚊𝚕𝚕
> ➤┃ 𝙰𝚗𝚝𝚒𝙻𝚒𝚗𝚔
> ➤┃ 𝙿𝚛𝚘𝚖𝚘𝚝𝚎
> ➤┃ 𝙳𝚎𝚖𝚘𝚝𝚎
> ➤┃ 𝙶𝚎𝚝𝚋𝚒𝚘
────────────────────
> ➤┃             📥 DOWNLOAD 📥
────────────────────
> ➤┃ 𝙰𝚙𝚔
> ➤┃ 𝙵𝚊𝚌𝚎𝚋𝚘𝚘𝚔
> ➤┃ 𝙼𝚎𝚍𝚒𝚊𝚏𝚒𝚛𝚎
> ➤┃ 𝙶𝚒𝚝𝚌𝚕𝚘𝚗𝚎
> ➤┃ 𝙶𝚍𝚛𝚒𝚟𝚎
> ➤┃ 𝙸𝚗𝚜𝚝𝚊
> ➤┃ 𝙿𝚕𝚊𝚢
> ➤┃ 𝚅𝚒𝚍𝚎𝚘
> ➤┃ 𝚃𝚒𝚔𝚝𝚘𝚔
────────────────────
> ➤┃               📡 SEARCH 🔎
────────────────────
> ➤┃ 𝙿𝚕𝚊𝚢
> ➤┃ 𝚈𝚝𝚜
> ➤┃ 𝙸𝚖𝚍𝚋
> ➤┃ 𝙶𝚘𝚘𝚐𝚕𝚎
> ➤┃ 𝙶𝚒𝚖𝚊𝚐𝚎
> ➤┃ 𝙻𝚢𝚛𝚒𝚌𝚜
────────────────────

> More commands coming soon... For Free Deployment on Render 
`;

    await sock.sendMessage(m.from, {
      image: { url: profilePictureUrl },
      caption: menuText.trim(),
      contextInfo: {
        forwardingScore: 5,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
          newsletterName: "Hans-Xmd",
          newsletterJid: "120363352087070233@newsletter",
        },
      }
    }, { quoted: m });
  }
};

export default menu;

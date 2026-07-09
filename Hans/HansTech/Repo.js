import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import fetch from 'node-fetch';

cmd({
  pattern: "repo",
  alias: [],
  desc: "Show bot repo",
  category: "main",
  react: "📦",
}, async (m, sock) => {
  try {
    const repoUrl = "https://api.github.com/repos/mrhanstz/HANS-XMD_V3";
    const response = await fetch(repoUrl);
    const repoData = await response.json();

    const styles = [
      `
╭━〔 *HANS-XMD_V2 REPO* 〕━⬣
┃🔧║*Repo:* ${repoData.html_url}
┃⭐║*Stars:* ${repoData.stargazers_count}
┃🍴║*Forks:* ${repoData.forks_count}
┃👁║*Watchers:* ${repoData.watchers_count}
┃💫║*Owner:* ${repoData.owner.login}
┃⚙️║*Status:* ${repoData.archived ? "Archived" : "Active"}
╰───────────────⬣`,

      `
═══❖*HANS-XMD_V3*═══
═══════════════
> ★║ GitHub Repo Info
> ★║ Stars: ${repoData.stargazers_count}
> ★║ Forks: ${repoData.forks_count}
> ★║ Watchers: ${repoData.watchers_count}
> ★║ Owner: ${repoData.owner.login}
> ★║ Status: ${repoData.archived ? "Archived" : "Active"}
> ★║ URL: ${repoData.html_url}
═══════════════❥`,

      `
╭───────────────◆
│    *HANS-XMD_V2 GITHUB*
║───────────────◆
│🔗 ${repoData.html_url}
│⭐ Stars: ${repoData.stargazers_count}
│🍴 Forks: ${repoData.forks_count}
│👁 Watchers: ${repoData.watchers_count}
│🛠 Status: ${repoData.archived ? "Archived" : "Active"}
╰────────────────◆`
    ];

    const caption = styles[Math.floor(Math.random() * styles.length)];

    await sock.sendMessage(m.from, {
      image: { url: "https://files.catbox.moe/fhox3r.jpg" },
      caption: caption,
      contextInfo: {
        forwardingScore: 5,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
          newsletterName: "HansTz - Hans-Xmd",
          newsletterJid: "120363421513037430@newsletter"
        }
      }
    }, { quoted: m });

    try {
      await sock.sendMessage(m.from, {
        audio: { url: "https://raw.githubusercontent.com/Mrhanstz/HANS-XMD_V3/main/Hans-Tz/HansTz.mp3" },
        mimetype: 'audio/mpeg',
        ptt: true
      }, { quoted: m });
    } catch (audioErr) {
      console.error('Repo audio send failed (non-fatal):', audioErr.message);
    }

  } catch (e) {
    await sock.sendMessage(m.from, { text: `❌ Error fetching repo info:\n${e.message}` }, { quoted: m });
    console.log("Repo Error:", e);
  }
});

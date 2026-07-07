import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import axios from 'axios';

cmd({
  pattern: "gitclone",
  alias: [],
  desc: "Clone a GitHub repo",
  category: "download",
  react: "📥",
}, async (m, sock) => {
  const prefix = config.PREFIX;
  const args = (m.text || '').split(' ');

  if (!args[0]) return sock.sendMessage(m.from, { text: `Where is the link?\nExample :\n${prefix}gitclone https://github.com/Mrhanstz/HANS-HANS-XMD_V2` }, { quoted: m });

  if (!isUrl(args[0]) && !args[0].includes('github.com')) return sock.sendMessage(m.from, { text: `Link invalid!!` }, { quoted: m });

  try {
    let regex1 = /(?:https|git)(?::\/\/|@)github\.com[\/:]([^\/:]+)\/(.+)/i;
    let [, user, repo] = args[0].match(regex1) || [];
    repo = repo.replace(/.git$/, '');

    let url = `https://api.github.com/repos/${user}/${repo}/zipball`;

    let filename = (await fetch(url, {method: 'HEAD'})).headers.get('content-disposition').match(/attachment; filename=(.*)/)[1];

    await sock.sendMessage(m.from, {
      document: { url: url },
      fileName: filename + '.zip',
      mimetype: 'application/zip'
    }, { quoted: m });
  } catch (error) {
    console.error('Error in Git Clone:', error.message);
    sock.sendMessage(m.from, { text: "❌ An error occurred while processing your request. Please try again later." }, { quoted: m });
  }
});

const isUrl = (string) => {
  const pattern = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;
  return pattern.test(string);
};

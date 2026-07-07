import { cmd } from '../../lib/commandRegistry.js';
import { exec } from 'child_process';
import fs from 'fs';
import { getRandom } from '../../lib/myfunc.js';
import config from '../../config.js';

cmd({
  pattern: 'bass',
  alias: ['blown', 'deep', 'earrape', 'hansfast', 'fat', 'nightcore', 'reverse', 'robot', 'slow', 'smooth', 'tupai'],
  desc: 'Apply audio effects to voice/media',
  category: 'converter',
  react: '🎵',
}, async (m, gss) => {
  try {
    const prefix = /^[\\/!#.]/gi.test(m.body) ? m.body.match(/^[\\/!#.]/gi)[0] : config.PREFIX;
    const cmd = m.body.startsWith(prefix) ? m.body.slice(prefix.length).split(' ')[0].toLowerCase() : '';
    const text = m.body.slice(prefix.length + cmd.length).trim();

    let set;
    if (cmd === 'bass') set = '-af equalizer=f=54:width_type=o:width=2:g=20';
    else if (cmd === 'blown') set = '-af acrusher=.1:1:64:0:log';
    else if (cmd === 'deep') set = '-af atempo=4/4,asetrate=44500*2/3';
    else if (cmd === 'earrape') set = '-af volume=12';
    else if (cmd === 'hansfast' || cmd === 'fast') set = '-filter:a "atempo=1.63,asetrate=44100"';
    else if (cmd === 'fat') set = '-filter:a "atempo=1.6,asetrate=22100"';
    else if (cmd === 'nightcore') set = '-filter:a atempo=1.06,asetrate=44100*1.25';
    else if (cmd === 'reverse') set = '-af areverse';
    else if (cmd === 'robot') set = '-af afftfilt="real=\'hypot(re,im)*sin(0)\':imag=\'hypot(re,im)*cos(0)\':win_size=512:overlap=0.75"';
    else if (cmd === 'slow') set = '-filter:a "atempo=0.5"';
    else if (cmd === 'smooth') set = '-af aecho=0.9:0.9:1000:0.3';
    else if (cmd === 'tupai') set = '-filter:a "atempo=1.6,asetrate=44100*1.5"';

    if (!m.quoted) return m.reply('*Reply to an audio/video message!*');

    const media = await m.quoted.download();
    const tmpIn = `./scs/${getRandom('.mp3')}`;
    const tmpOut = `./scs/${getRandom('.mp3')}`;

    fs.writeFileSync(tmpIn, media);
    exec(`ffmpeg -i ${tmpIn} ${set} ${tmpOut}`, async (err) => {
      if (err) { m.reply('❌ Error processing audio'); return; }
      const audio = fs.readFileSync(tmpOut);
      await gss.sendMessage(m.from, { audio, mimetype: 'audio/mpeg', ptt: false }, { quoted: m });
      fs.unlinkSync(tmpIn);
      fs.unlinkSync(tmpOut);
    });
  } catch (e) {
    console.error('voicechanger error:', e);
    m.reply('An error occurred while processing the command.');
  }
});

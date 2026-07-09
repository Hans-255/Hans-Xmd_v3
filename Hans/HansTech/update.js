import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import { exec } from 'child_process';

cmd({
  pattern: 'update',
  alias: ['pull'],
  desc: 'Pull latest code from GitHub and restart the bot (owner only)',
  category: 'owner',
  react: '🔄',
}, async (m, Matrix) => {
  const botNumber = await Matrix.decodeJid(Matrix.user.id);
  const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);
  if (!isCreator) return m.reply('*📛 THIS IS AN OWNER COMMAND*');

  await m.reply('🔄 Checking for updates...');

  exec('git pull', { cwd: process.cwd() }, async (err, stdout, stderr) => {
    if (err) {
      console.error('Update error:', err.message);
      return m.reply(`❌ Update failed:\n${err.message}`);
    }

    const output = (stdout || stderr || '').trim();

    if (/already up to date/i.test(output)) {
      return m.reply('✅ Already up to date. No changes to pull.');
    }

    await m.reply(`✅ Update pulled:\n\n${output}\n\nRestarting bot...`);
    setTimeout(() => process.exit(0), 1500);
  });
});

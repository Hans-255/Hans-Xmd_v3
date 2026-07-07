import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "restart",
  alias: [],
  desc: "Restart the bot",
  category: "owner",
  react: "🔄",
}, async (m) => {
  try {
    m.reply('Proses....');
    await process.exit();
  } catch (error) {
    console.error(error);
    await m.React("❌");
    return m.reply(`An error occurred while restarting the bot: ${error.message}`);
  }
});

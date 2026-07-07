import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "king",
  alias: [],
  desc: "King v3 fun command",
  category: "fun",
  react: "👑",
}, async (m, sock) => {
  try {
    await m.reply('👑 *KING V3* 👑\n\n> Powered by Hans-Xmd');
  } catch (error) {
    console.error('Error in king command:', error);
    m.reply('An error occurred.');
  }
});

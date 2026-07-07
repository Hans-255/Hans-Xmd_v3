import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "owner",
  alias: [],
  desc: "Get owner contact",
  category: "main",
  react: "👤",
}, async (m, gss) => {
  const ownernumber = config.OWNER_NUMBER;
  try {
    await gss.sendContact(m.from, [ownernumber], m);
    await m.React("✅");
  } catch (error) {
    console.error('Error sending owner contact:', error);
    m.reply('Error sending owner contact.');
    await m.React("❌");
  }
});

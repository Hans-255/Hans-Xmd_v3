import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import { eBinary } from '../../lib/binary.js';

cmd({
  pattern: "ebinary",
  alias: [],
  desc: "Encode to binary",
  category: "converter",
  react: "🔢",
}, async (m, gss) => {
  const text = m.text || '';
  if (!text) return m.reply('Please provide a question.');
  let db = await eBinary(text);
  m.reply(db);
});

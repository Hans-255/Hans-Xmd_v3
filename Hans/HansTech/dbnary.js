import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import { dBinary } from '../../lib/binary.js';

cmd({
  pattern: "dbinary",
  alias: [],
  desc: "Decode binary",
  category: "converter",
  react: "🔢",
}, async (m, gss) => {
  const text = m.text || '';
  if (!text) return m.reply('Please provide a text.');
  let db = await dBinary(text);
  m.reply(db);
});

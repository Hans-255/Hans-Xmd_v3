import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: null,
  desc: 'Auto-behavior middleware',
  category: 'system',
  react: null,
}, async (m, sock) => {
  if (config.AUTO_TYPING && m.from) sock.sendPresenceUpdate('composing', m.from);
  if (config.AUTO_RECORDING && m.from) sock.sendPresenceUpdate('recording', m.from);
  if (m.from) sock.sendPresenceUpdate(config.ALWAYS_ONLINE ? 'available' : 'unavailable', m.from);
  if (config.AUTO_READ) await sock.readMessages([m.key]);
  if (config.AUTO_BLOCK && m.sender && m.sender.startsWith('221')) await sock.updateBlockStatus(m.sender, 'block');
});

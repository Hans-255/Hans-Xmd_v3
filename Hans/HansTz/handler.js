import { serialize, decodeJid } from '../../lib/Serializer.js';
import path from 'path';
import fs from 'fs/promises';
import config from '../../config.js';
import { handleAntilink } from './antilink.js';
import { fileURLToPath } from 'url';
import { commands } from '../../lib/commandRegistry.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let pluginsLoaded = false;

async function loadPlugins() {
  if (pluginsLoaded) return;
  pluginsLoaded = true;
  const pluginDir = path.join(__dirname, '..', 'HansTech');
  const files = await fs.readdir(pluginDir);
  for (const file of files.filter(f => f.endsWith('.js'))) {
    try {
      await import(`file://${path.join(pluginDir, file)}`);
    } catch (err) {
      console.error(`Failed to load plugin ${file}:`, err.message);
    }
  }
  console.log(`✅ Loaded ${commands.length} commands`);
}

export const getGroupAdmins = (participants) => {
  let admins = [];
  for (let i of participants) {
    if (i.admin === 'superadmin' || i.admin === 'admin') admins.push(i.id);
  }
  return admins || [];
};

const Handler = async (chatUpdate, sock, logger) => {
  try {
    if (chatUpdate.type !== 'notify') return;

    await loadPlugins();

    const m = serialize(JSON.parse(JSON.stringify(chatUpdate.messages[0])), sock, logger);
    if (!m.message) return;

    let participants = [];
    if (m.isGroup) {
      try {
        const meta = await sock.groupMetadata(m.from);
        participants = meta.participants;
      } catch (err) {
        console.error(`groupMetadata failed for ${m.from}:`, err.message);
        participants = [];
      }
    }
    const groupAdmins = m.isGroup ? getGroupAdmins(participants) : [];
    const botId = sock.user.id.split(':')[0] + '@s.whatsapp.net';
    const isBotAdmins = m.isGroup ? groupAdmins.includes(botId) : false;
    const isAdmins = m.isGroup ? groupAdmins.includes(m.sender) : false;

    const PREFIX_REGEX = /^[\\/!#.]/;
    const prefixMatch = PREFIX_REGEX.test(m.body) ? m.body.match(PREFIX_REGEX) : null;
    const prefix = prefixMatch ? prefixMatch[0] : config.PREFIX;
    const cmd = m.body.startsWith(prefix) ? m.body.slice(prefix.length).split(' ')[0].toLowerCase() : '';

    if (m.key && m.key.remoteJid === 'status@broadcast' && config.AUTO_STATUS_SEEN) {
      await sock.readMessages([m.key]);
    }

    const botNumber = await sock.decodeJid(sock.user.id);
    const ownerNumber = config.OWNER_NUMBER + '@s.whatsapp.net';
    const isCreator = m.sender === ownerNumber || m.sender === botNumber;

    if (!config.MODE || config.MODE !== 'public') {
      if (!isCreator) return;
    }

    try {
      await handleAntilink(m, sock, logger, isAdmins, isBotAdmins, isCreator);
    } catch (err) {
      console.error('Antilink handler error:', err.message);
    }

    // Run middleware commands (pattern: null) on every message
    for (const c of commands) {
      if (c.pattern === null || c.pattern === undefined) {
        try {
          await c.fn(m, sock);
        } catch (err) {
          console.error(`Middleware error [${c.desc}]:`, err.message);
        }
      }
    }

    // Route to matching command
    if (!cmd) return;

    const matched = commands.find(c => {
      if (!c.pattern) return false;
      return c.pattern === cmd || (Array.isArray(c.alias) && c.alias.includes(cmd));
    });

    if (matched) {
      // Auto-react before executing
      if (matched.react) {
        try { await m.React(matched.react); } catch (_) {}
      }
      try {
        await matched.fn(m, sock);
      } catch (err) {
        console.error(`Command error [${matched.pattern}]:`, err.message);
        try { m.reply('❌ Error: ' + err.message); } catch (_) {}
      }
    }

  } catch (e) {
    console.error('Handler error:', e);
  }
};

export default Handler;

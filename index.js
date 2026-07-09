import dotenv from 'dotenv';
dotenv.config();

import {
  makeWASocket,
  Browsers,
  fetchLatestBaileysVersion,
  DisconnectReason,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';

import { Handler, Callupdate, GroupUpdate } from './Hans/HansTz/index.js';
import express from 'express';
import pino from 'pino';
import fs from 'fs';
import NodeCache from 'node-cache';
import path from 'path';
import chalk from 'chalk';
import moment from 'moment-timezone';
import axios from 'axios';
import config from './config.js';
import { emojis, doReact } from './lib/autoreact.js';

const sessionName = 'session';
const sessionDir = './Hans_Session';
const credsPath = path.join(sessionDir, 'creds.json');
const orange = chalk.bold.hex('#FFA500');
const lime = chalk.bold.hex('#32CD32');
let useQR = false;
let initialConnection = true;
let reconnectCount = 0;
const PORT = process.env.PORT || 3000;

const app = express();

const MAIN_LOGGER = pino({ timestamp: () => `,"time":"${new Date().toJSON()}"` });
const logger = MAIN_LOGGER.child({});
logger.level = 'trace';

const msgRetryCounterCache = new NodeCache();

if (!fs.existsSync(sessionDir)) fs.mkdirSync(sessionDir);

async function downloadSessionData() {
  if (!config.SESSION_ID) {
    console.error('Please add your session to SESSION_ID env !!');
    return false;
  }
  try {
    console.log('Downloading Hans_Session...');
    const { File } = await import('megajs');
    const sessdata = config.SESSION_ID.replace('HansTz&', '');
    const filer = File.fromURL(`https://mega.nz/file/${sessdata}`);
    return new Promise((resolve) => {
      let _done = false;
      filer.download((err, data) => {
        if (_done) return; _done = true;
        if (err) { console.error('Error downloading session:', err); resolve(false); return; }
        fs.writeFile(credsPath, data, (err) => {
          if (err) { console.error('Error saving session:', err); resolve(false); return; }
          console.log('Hans_Session downloaded ✅');
          resolve(true);
        });
      });
    });
  } catch (error) {
    console.error('Error in downloadSessionData:', error);
    return false;
  }
}

async function start() {
  try {
    const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
    const { version, isLatest } = await fetchLatestBaileysVersion();
    console.log(`Hans-xmd using WA v${version.join('.')}, isLatest: ${isLatest}`);

    const Matrix = makeWASocket({
      version,
      logger: pino({ level: 'silent' }),
      printQRInTerminal: useQR,
      browser: ['Hans-Xmd', 'safari', '3.3'],
      auth: state,
      getMessage: async (key) => ({ conversation: 'Hans-xmd whatsapp user bot' }),
    });

    if (typeof Matrix.ev.setMaxListeners === 'function') {
      Matrix.ev.setMaxListeners(50);
    }

    Matrix.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect } = update;
      if (connection === 'close') {
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        console.log(`Connection closed, status: ${statusCode}`);
        if (statusCode === DisconnectReason.loggedOut) {
          console.log('Session logged out. Update SESSION_ID and redeploy.');
        } else if (statusCode === DisconnectReason.connectionReplaced) {
          console.log('Connection replaced, stopping.');
        } else {
          reconnectCount++;
          console.log(`Reconnecting in ${Math.min(5 * reconnectCount, 60)}s...`);
          setTimeout(start, Math.min(5000 * reconnectCount, 60000));
        }
      } else if (connection === 'open') {
        initialConnection = false;
        reconnectCount = 0;
        console.log(lime('✅ Connected to WhatsApp!'));
        console.log(orange(`Bot: ${Matrix.user.name} | ${Matrix.user.id}`));
      }
    });

    Matrix.ev.on('creds.update', saveCreds);

    Matrix.ev.on('call', async (json) => Callupdate(json, Matrix));
    Matrix.ev.on('group-participants.update', async (json) => GroupUpdate(Matrix, json));
    Matrix.ev.on('messages.upsert', async (chatUpdate) => {
      try {
        const mek = chatUpdate.messages[0];
        if (!mek.key.fromMe && config.AUTO_REACT) {
          if (mek.message) {
            const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
            await doReact(randomEmoji, mek, Matrix);
          }
        }
        await Handler(chatUpdate, Matrix, logger);
      } catch (err) {
        console.error('Error handling message:', err);
      }
    });
  } catch (error) {
    console.error('Critical Error:', error);
    reconnectCount++;
    setTimeout(start, Math.min(5000 * reconnectCount, 60000));
  }
}

async function init() {
  if (fs.existsSync(credsPath)) {
    console.log('🔒 Session file found, proceeding without QR code.');
    await start();
  } else {
    const sessionDownloaded = await downloadSessionData();
    if (sessionDownloaded) {
      console.log('🔒 Session downloaded, starting bot.');
      await start();
    } else {
      console.log('No session found or downloaded, QR code will be printed for authentication.');
      useQR = true;
      await start();
    }
  }
}

app.use(express.static(path.join(process.cwd(), 'Hans')));
app.get('/', (req, res) => res.sendFile(path.join(process.cwd(), 'Hans', 'index.html')));
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  init();
});

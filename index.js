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
import config from './config.cjs';
import pkg from './lib/autoreact.cjs';

const { emojis, doReact } = pkg;

// Constants
const sessionName = "session";
const sessionDir = './Hans_Session';
const credsPath = path.join(sessionDir, 'creds.json');
const orange = chalk.bold.hex("#FFA500");
const lime = chalk.bold.hex("#32CD32");
let useQR = false;
let initialConnection = true;
let reconnectCount = 0;
let reconnectCount = 0;
const PORT = process.env.PORT || 3000;

// Initialize express
const app = express();

// Logger setup
const MAIN_LOGGER = pino({
    timestamp: () => `,"time":"${new Date().toJSON()}"`
});
const logger = MAIN_LOGGER.child({});
logger.level = "trace";

const msgRetryCounterCache = new NodeCache();

// Ensure session directory exists
if (!fs.existsSync(sessionDir)) {
    fs.mkdirSync(sessionDir);
}

// Mega.nz session download function
async function downloadSessionData() {
    if (!config.SESSION_ID) {
        console.error('Please add your session to SESSION_ID env !!');
        return false;
    }

    try {
        console.log('Downloading Hans_Session...');
        const { File } = await import('megajs');
        const sessdata = config.SESSION_ID.replace("HansTz&", '');
        const filer = File.fromURL(`https://mega.nz/file/${sessdata}`);
        
        return new Promise((resolve) => {
            let _done = false;
            filer.download((err, data) => {
                if (_done) return; _done = true;
                if (err) {
                    console.error('Error downloading session:', err);
                    resolve(false);
                    return;
                }
                fs.writeFile(credsPath, data, (err) => {
                    if (err) {
                        console.error('Error saving session:', err);
                        resolve(false);
                        return;
                    }
                    console.log("Hans_Session downloaded ✅");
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
            browser: ["Hans-Xmd", "safari", "3.3"],
            auth: state,
            getMessage: async (key) => {
                return { conversation: "Hans-xmd whatsapp user bot" };
            }
        });

        Matrix.ev.on('connection.update', async (update) => {
            const { connection, lastDisconnect } = update;
            if (connection === 'close') {
                  const statusCode = lastDisconnect?.error?.output?.statusCode;
                  console.log(`Connection closed, status: ${statusCode}`);
                  if (statusCode === DisconnectReason.loggedOut) {
                      console.log('Session logged out. Update SESSION_ID and redeploy.');
                  } else if (statusCode === DisconnectReason.connectionReplaced) {
                      console.log('Connection replaced by another session.');
                  } else {
                      reconnectCount++;
                      const delay = Math.min(5000 * reconnectCount, 60000);
                      console.log(`Reconnecting in ${delay/1000}s (attempt ${reconnectCount})...`);
                      setTimeout(start, delay);
                  }
            } else if (connection === 'open') {
                reconnectCount = 0;
                if (initialConnection) {
                    console.log(chalk.green("✔️Hans-Xmd ɪs ɴᴏᴡ ᴏɴʟɪɴᴇ ᴀɴᴅ ᴘᴏᴡᴇʀᴇᴅ ᴜᴘ"));

                    const image = { url: "https://files.catbox.moe/mn835l.jpg" };
                    const caption = `
━━『 Hans-Xmd Connected 』━━
━━━━━━━━━━━━━━━━
> ⚡┃*ʙᴏᴛ ɴᴀᴍᴇ:* Hans-Xmd
> 👑┃*ᴏᴡɴᴇʀ:* Hans-Xmd
> ⚙️┃*ᴍᴏᴅᴇ:* ${config.MODE}
> �┃*ᴘʀᴇꜰɪx:* ${config.PREFIX}
> ✅┃*ꜱᴛᴀᴛᴜꜱ:* ᴏɴʟɪɴᴇ & ꜱᴛᴀʙʟᴇ
━━━━━━━━━━━━━━━━
`;

                    const messagePayload = {
                        image,
                        caption,
                        contextInfo: {
                            isForwarded: true,
                            forwardingScore: 999,
                            forwardedNewsletterMessageInfo: {
                                newsletterJid: '120363352087070233@newsletter',
                                newsletterName: "HANS-XMD",
                                serverMessageId: -1,
                            },
                            externalAdReply: {
                                title: "HANS-XMD",
                                body: "ᴘᴏᴡᴇʀᴇᴅ ʙʏ Hans-Xmd",
                                thumbnailUrl: 'https://files.catbox.moe/mn835l.jpg',
                                sourceUrl: 'https://whatsapp.com/channel/0029VasiOoR3bbUw5aV4qB31',
                                mediaType: 1,
                                renderLargerThumbnail: false,
                            },
                        },
                    };

                    await Matrix.sendMessage(Matrix.user.id, messagePayload);
                    initialConnection = false;
                } else {
                    console.log(chalk.blue("♻️ Connection reestablished after restart."));
                }
            }
        });

        Matrix.ev.on('creds.update', saveCreds);
        Matrix.ev.on("messages.upsert", async chatUpdate => await Handler(chatUpdate, Matrix, logger));
        Matrix.ev.on("call", async (json) => await Callupdate(json, Matrix));
        Matrix.ev.on("group-participants.update", async (messag) => await GroupUpdate(Matrix, messag));

        if (config.MODE === "public") {
            Matrix.public = true;
        } else if (config.MODE === "private") {
            Matrix.public = false;
        }

        // Auto reaction feature
        Matrix.ev.on('messages.upsert', async (chatUpdate) => {
            try {
                const mek = chatUpdate.messages[0];
                if (!mek.key.fromMe && config.AUTO_REACT) {
                    if (mek.message) {
                        const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
                        await doReact(randomEmoji, mek, Matrix);
                    }
                }
            } catch (err) {
                console.error('Error during auto reaction:', err);
            }
        });

    } catch (error) {
        console.error('Critical Error:', error);
        reconnectCount++; setTimeout(start, Math.min(5000 * reconnectCount, 60000));
    }
}

async function init() {
    if (fs.existsSync(credsPath)) {
        console.log("🔒 Session file found, proceeding without QR code.");
        await start();
    } else {
        const sessionDownloaded = await downloadSessionData();
        if (sessionDownloaded) {
            console.log("🔒 Session downloaded, starting bot.");
            await start();
        } else {
            console.log("No session found or downloaded, QR code will be printed for authentication.");
            useQR = true;
            await start();
        }
    }
}

// Serve static files from 'mydata' folder
app.use(express.static(path.join(process.cwd(), 'Hans')));

// Serve index.html for root path
app.get('/', (req, res) => {
    res.sendFile(path.join(process.cwd(), 'Hans', 'index.html'));
});

// Start express server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    init();
});
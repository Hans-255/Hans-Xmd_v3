import pkg from '@whiskeysockets/baileys';
const { proto, getContentType, areJidsSameUser, generateWAMessage } = pkg;
import fs from 'fs';
import crypto from 'crypto';
import axios from 'axios';
import moment from 'moment-timezone';
import { sizeFormatter } from 'human-readable';
import util from 'util';
import Jimp from 'jimp';

export const unixTimestampSeconds = (date = new Date()) => Math.floor(date.getTime() / 1000);

export const generateMessageTag = (epoch) => {
  let tag = unixTimestampSeconds().toString();
  if (epoch) tag += '.--' + epoch;
  return tag;
};

export const processTime = (timestamp, now) =>
  moment.duration(now - moment(timestamp * 1000)).asSeconds();

export const getRandom = (ext) => `${Math.floor(Math.random() * 10000)}${ext}`;

export const getBuffer = async (url, options) => {
  try {
    const res = await axios({ method: 'get', url, headers: { 'DNT': 1, 'Upgrade-Insecure-Request': 1 }, ...options, responseType: 'arraybuffer' });
    return res.data;
  } catch (err) { return err; }
};

export const fetchJson = async (url, options) => {
  try {
    const res = await axios({ method: 'GET', url, headers: { 'User-Agent': 'Mozilla/5.0' }, ...options });
    return res.data;
  } catch (err) { return err; }
};

export function runtime(seconds) {
  seconds = Number(seconds);
  const d = Math.floor(seconds / (3600 * 24));
  const h = Math.floor((seconds % (3600 * 24)) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return [
    d > 0 ? d + (d === 1 ? ' day, ' : ' days, ') : '',
    h > 0 ? h + (h === 1 ? ' hour, ' : ' hours, ') : '',
    m > 0 ? m + (m === 1 ? ' minute, ' : ' minutes, ') : '',
    s > 0 ? s + (s === 1 ? ' second' : ' seconds') : '',
  ].join('');
}

export const clockString = (ms) => {
  const h = isNaN(ms) ? '--' : Math.floor(ms / 3600000);
  const m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60;
  const s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60;
  return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
};

export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const isUrl = (url) =>
  url.match(new RegExp(/https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&/=]*)/, 'gi'));

export const reSize = (buffer, ukur1, ukur2) =>
  new Promise(async (resolve, reject) => {
    const baper = await Jimp.read(buffer);
    resolve(await baper.resize(ukur1, ukur2).getBufferAsync(Jimp.MIME_JPEG));
  });

export const getTime = (format, date) =>
  date ? moment(date).locale('id').format(format) : moment.tz('Asia/Kolkata').locale('id').format(format);

export const formatDate = (n, locale = 'id') =>
  new Date(n).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });

export const tanggal = (numer) => {
  const myMonths = ['january','february','march','april','may','june','july','august','September','october','November','December'];
  const myDays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const tgl = new Date(numer);
  const day = tgl.getDate();
  const bulan = tgl.getMonth();
  const thisDay = myDays[tgl.getDay()];
  const yy = tgl.getYear();
  const year = yy < 1000 ? yy + 1900 : yy;
  return `${thisDay}, ${day} - ${myMonths[bulan]} - ${year}`;
};

export const formatp = sizeFormatter({
  std: 'JEDEC',
  decimalPlaces: 2,
  keepTrailingZeroes: false,
  render: (literal, symbol) => `${literal} ${symbol}B`,
});

export const jsonformat = (string) => JSON.stringify(string, null, 2);

export const logic = (check, inp, out) => {
  if (inp.length !== out.length) throw new Error('Input and Output must have same length');
  for (let i in inp) if (util.isDeepStrictEqual(check, inp[i])) return out[i];
  return null;
};

export const generateProfilePicture = async (buffer) => {
  const jimp = await Jimp.read(buffer);
  const cropped = jimp.crop(0, 0, jimp.getWidth(), jimp.getHeight());
  return {
    img: await cropped.scaleToFit(720, 720).getBufferAsync(Jimp.MIME_JPEG),
    preview: await cropped.scaleToFit(720, 720).getBufferAsync(Jimp.MIME_JPEG),
  };
};

export const bytesToSize = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes','KB','MB','GB','TB','PB','EB','ZB','YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export const getSizeMedia = (path) =>
  new Promise((resolve, reject) => {
    if (/http/.test(path)) {
      axios.get(path).then(res => {
        const length = parseInt(res.headers['content-length']);
        if (!isNaN(length)) resolve(bytesToSize(length, 3));
      });
    } else if (Buffer.isBuffer(path)) {
      const length = Buffer.byteLength(path);
      if (!isNaN(length)) resolve(bytesToSize(length, 3));
    } else { reject('error'); }
  });

export const parseMention = (text = '') =>
  [...text.matchAll(/@([0-9]{5,16}|0)/g)].map(v => v[1] + '@s.whatsapp.net');

export const getGroupAdmins = (participants) => {
  let admins = [];
  for (let i of participants) {
    if (i.admin === 'superadmin' || i.admin === 'admin') admins.push(i.id);
  }
  return admins || [];
};

export const smsg = (conn, m, store) => {
  if (!m) return m;
  const M = proto.WebMessageInfo;
  if (m.key) {
    m.id = m.key.id;
    m.isBaileys = m.id.startsWith('BAE5') && m.id.length === 16;
    m.chat = m.key.remoteJid;
    m.fromMe = m.key.fromMe;
    m.isGroup = m.chat.endsWith('@g.us');
    m.sender = conn.decodeJid(m.fromMe && conn.user.id || m.participant || m.key.participant || m.chat || '');
    if (m.isGroup) m.participant = conn.decodeJid(m.key.participant) || '';
  }
  if (m.message) {
    m.mtype = getContentType(m.message);
    m.msg = (m.mtype === 'viewOnceMessage' ? m.message[m.mtype].message[getContentType(m.message[m.mtype].message)] : m.message[m.mtype]);
    m.body = m.message.conversation || m.msg.caption || m.msg.text || (m.mtype === 'listResponseMessage' && m.msg.singleSelectReply.selectedRowId) || (m.mtype === 'buttonsResponseMessage' && m.msg.selectedButtonId) || (m.mtype === 'viewOnceMessage' && m.msg.caption) || m.text;
    const quoted = m.quoted = m.msg.contextInfo ? m.msg.contextInfo.quotedMessage : null;
    m.mentionedJid = m.msg.contextInfo ? m.msg.contextInfo.mentionedJid : [];
    if (m.quoted) {
      let type = Object.keys(m.quoted)[0];
      m.quoted = m.quoted[type];
      if (['productMessage'].includes(type)) { type = Object.keys(m.quoted)[0]; m.quoted = m.quoted[type]; }
      if (typeof m.quoted === 'string') m.quoted = { text: m.quoted };
      m.quoted.mtype = type;
      m.quoted.id = m.msg.contextInfo.stanzaId;
      m.quoted.chat = m.msg.contextInfo.remoteJid || m.chat;
      m.quoted.isBaileys = m.quoted.id ? m.quoted.id.startsWith('BAE5') && m.quoted.id.length === 16 : false;
      m.quoted.sender = conn.decodeJid(m.msg.contextInfo.participant);
      m.quoted.fromMe = m.quoted.sender === conn.decodeJid(conn.user.id);
      m.quoted.text = m.quoted.text || m.quoted.caption || m.quoted.conversation || m.quoted.contentText || m.quoted.selectedDisplayText || m.quoted.title || '';
      m.quoted.mentionedJid = m.msg.contextInfo ? m.msg.contextInfo.mentionedJid : [];
      m.getQuotedObj = m.getQuotedMessage = async () => {
        if (!m.quoted.id) return false;
        const q = await store.loadMessage(m.chat, m.quoted.id, conn);
        return smsg(conn, q, store);
      };
      const vM = m.quoted.fakeObj = M.fromObject({ key: { remoteJid: m.quoted.chat, fromMe: m.quoted.fromMe, id: m.quoted.id }, message: quoted, ...(m.isGroup ? { participant: m.quoted.sender } : {}) });
      m.quoted.delete = () => conn.sendMessage(m.quoted.chat, { delete: vM.key });
      m.quoted.copyNForward = (jid, forceForward = false, options = {}) => conn.copyNForward(jid, vM, forceForward, options);
      m.quoted.download = () => conn.downloadMediaMessage(m.quoted);
    }
  }
  if (m.msg && m.msg.url) m.download = () => conn.downloadMediaMessage(m.msg);
  m.text = (m.msg && (m.msg.text || m.msg.caption)) || (m.message && m.message.conversation) || '';
  m.reply = (text, chatId = m.chat, options = {}) =>
    Buffer.isBuffer(text) ? conn.sendMedia(chatId, text, 'file', '', m, { ...options }) : conn.sendText(chatId, text, m, { ...options });
  m.copy = () => smsg(conn, M.fromObject(M.toObject(m)));
  m.copyNForward = (jid = m.chat, forceForward = false, options = {}) => conn.copyNForward(jid, m, forceForward, options);
  conn.appenTextMessage = async (text, chatUpdate) => {
    let messages = await generateWAMessage(m.chat, { text, mentions: m.mentionedJid }, { userJid: conn.user.id, quoted: m.quoted && m.quoted.fakeObj });
    messages.key.fromMe = areJidsSameUser(m.sender, conn.user.id);
    messages.key.id = m.key.id;
    messages.pushName = m.pushName;
    if (m.isGroup) messages.participant = m.sender;
    conn.ev.emit('messages.upsert', { ...chatUpdate, messages: [proto.WebMessageInfo.fromObject(messages)], type: 'append' });
  };
  return m;
};

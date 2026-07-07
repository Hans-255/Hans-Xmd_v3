import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { tmpdir } from 'os';
import { createRequire } from 'module';
import { exec } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';

const execAsync = promisify(exec);
const require = createRequire(import.meta.url);
const ff = require('fluent-ffmpeg');
const webp = require('node-webpmux');

export async function imageToWebp(media) {
  const tmpOut = path.join(tmpdir(), `${crypto.randomBytes(6).readUIntLE(0, 6).toString(36)}.webp`);
  const tmpIn  = path.join(tmpdir(), `${crypto.randomBytes(6).readUIntLE(0, 6).toString(36)}.jpg`);
  fs.writeFileSync(tmpIn, media);
  await new Promise((resolve, reject) => {
    ff(tmpIn).on('error', reject).on('end', () => resolve(true))
      .addOutputOptions(['-vcodec', 'libwebp', '-vf', "scale='min(320,iw)':min'(320,ih)':force_original_aspect_ratio=decrease,fps=15,pad=320:320:-1:-1:color=white@0.0,split[a][b];[a]palettegen=reserve_transparent=on:transparency_color=ffffff[p];[b][p]paletteuse"])
      .toFormat('webp').save(tmpOut);
  });
  const buff = fs.readFileSync(tmpOut);
  fs.unlinkSync(tmpOut); fs.unlinkSync(tmpIn);
  return buff;
}

export async function videoToWebp(media) {
  const tmpOut = path.join(tmpdir(), `${crypto.randomBytes(6).readUIntLE(0, 6).toString(36)}.webp`);
  const tmpIn  = path.join(tmpdir(), `${crypto.randomBytes(6).readUIntLE(0, 6).toString(36)}.mp4`);
  fs.writeFileSync(tmpIn, media);
  await new Promise((resolve, reject) => {
    ff(tmpIn).on('error', reject).on('end', () => resolve(true))
      .addOutputOptions(['-vcodec', 'libwebp', '-vf', "scale='min(320,iw)':min'(320,ih)':force_original_aspect_ratio=decrease,fps=15,pad=320:320:-1:-1:color=white@0.0,split[a][b];[a]palettegen=reserve_transparent=on:transparency_color=ffffff[p];[b][p]paletteuse", '-loop', '0', '-ss', '00:00:00', '-t', '00:00:05', '-preset', 'default', '-an', '-vsync', '0'])
      .toFormat('webp').save(tmpOut);
  });
  const buff = fs.readFileSync(tmpOut);
  fs.unlinkSync(tmpOut); fs.unlinkSync(tmpIn);
  return buff;
}

async function _writeExifToFile(wMedia, metadata) {
  const tmpIn  = path.join(tmpdir(), `${crypto.randomBytes(6).readUIntLE(0, 6).toString(36)}.webp`);
  const tmpOut = path.join(tmpdir(), `${crypto.randomBytes(6).readUIntLE(0, 6).toString(36)}.webp`);
  fs.writeFileSync(tmpIn, wMedia);
  if (metadata.packname || metadata.author) {
    const img  = new webp.Image();
    const json = { 'sticker-pack-id': 'https://github.com/Hans-255/Hans-Xmd_v3', 'sticker-pack-name': metadata.packname, 'sticker-pack-publisher': metadata.author, emojis: metadata.categories || [''] };
    const exifAttr = Buffer.from([0x49,0x49,0x2A,0x00,0x08,0x00,0x00,0x00,0x01,0x00,0x41,0x57,0x07,0x00,0x00,0x00,0x00,0x00,0x16,0x00,0x00,0x00]);
    const jsonBuff = Buffer.from(JSON.stringify(json), 'utf-8');
    const exif = Buffer.concat([exifAttr, jsonBuff]);
    exif.writeUIntLE(jsonBuff.length, 14, 4);
    await img.load(tmpIn);
    fs.unlinkSync(tmpIn);
    img.exif = exif;
    await img.save(tmpOut);
    return tmpOut;
  }
}

export async function writeExifImg(media, metadata) {
  return _writeExifToFile(await imageToWebp(media), metadata);
}

export async function writeExifVid(media, metadata) {
  return _writeExifToFile(await videoToWebp(media), metadata);
}

export async function writeExif(media, metadata) {
  const wMedia = /webp/.test(media.mimetype) ? media.data : /image/.test(media.mimetype) ? await imageToWebp(media.data) : /video/.test(media.mimetype) ? await videoToWebp(media.data) : '';
  return _writeExifToFile(wMedia, metadata);
}

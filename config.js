import dotenv from 'dotenv';
dotenv.config();

const config = {
  SESSION_ID:        process.env.SESSION_ID        || 'HansTz&bPgU3LzR#9X4BDm9yEUYXtmMgC-GFiTB4KjyvY3x1WnYbj8r7rB0',
  PREFIX:            process.env.PREFIX            || '.',
  MODE:              process.env.MODE              || 'public',
  OWNER_NAME:        process.env.OWNER_NAME        || '©HansTz',
  OWNER_NUMBER:      process.env.OWNER_NUMBER      || '255753668403',
  GEMINI_KEY:        process.env.GEMINI_KEY        || 'AIzaSyCUPaxfIdZawsKZKqCqJcC-GWiQPCXKTDc',
  ANTILINK_WARNINGS: Number(process.env.ANTILINK_WARNINGS) || 4,

  // Boolean flags — defaults shown after ||
  AUTO_STATUS_SEEN: process.env.AUTO_STATUS_SEEN !== 'false',  // default true
  AUTO_READ:        process.env.AUTO_READ        === 'true',   // default false
  AUTO_TYPING:      process.env.AUTO_TYPING      === 'true',   // default false
  AUTO_RECORDING:   process.env.AUTO_RECORDING   === 'true',   // default false
  ALWAYS_ONLINE:    process.env.ALWAYS_ONLINE    === 'true',   // default false
  AUTO_REACT:       process.env.AUTO_REACT       === 'true',   // default false
  AUTO_STICKER:     process.env.AUTO_STICKER     === 'true',   // default false
  AUTO_BLOCK:       process.env.AUTO_BLOCK       !== 'false',  // default true
  REJECT_CALL:      process.env.REJECT_CALL      === 'true',   // default false
  WELCOME:          process.env.WELCOME          === 'true',   // default false
  CHATBOT:          process.env.CHATBOT          === 'true',   // default false
  VOICE_CHATBOT:    process.env.VOICE_CHATBOT    === 'true',   // default false
};

export default config;

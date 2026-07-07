import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "setdescription",
  alias: ["setdesc", "setgroupbio"],
  desc: "Set group description",
  category: "group",
  react: "ℹ️",
}, async (m, gss) => {
  try {
    const botNumber = await gss.decodeJid(gss.user.id);
    const text = m.text || '';

    if (!m.isGroup) return m.reply("*📛 THIS COMMAND CAN ONLY BE USED IN GROUPS*");
    const groupMetadata = await gss.groupMetadata(m.from);
    const participants = groupMetadata.participants;
    const botAdmin = participants.find(p => p.id === botNumber)?.admin;
    const senderAdmin = participants.find(p => p.id === m.sender)?.admin;

    if (!botAdmin) return m.reply("*📛 BOT MUST BE AN ADMIN TO USE THIS COMMAND*");
    if (!senderAdmin) return m.reply("*📛 YOU MUST BE AN ADMIN TO USE THIS COMMAND*");

    if (!text) return m.reply("*📛 PLEASE PROVIDE A DESCRIPTION TO SET*");

    await gss.groupUpdateDescription(m.from, text);
    m.reply(`Group Description Has Been Set To: ${text}`);
  } catch (error) {
    console.error('Error:', error);
    m.reply('An error occurred while processing the command.');
  }
});

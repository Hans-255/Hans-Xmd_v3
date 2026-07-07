import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: 'voicechatbot',
  alias: [],
  desc: 'Toggle voice chatbot',
  category: 'ai',
  react: '🎤',
}, async (m, Matrix) => {
  const botNumber = await Matrix.decodeJid(Matrix.user.id);
  const isCreator = [botNumber, config.OWNER_NUMBER + '@s.whatsapp.net'].includes(m.sender);
  if (!isCreator) return m.reply('*Only admin*');
  const prefix = /^[\\/!#.]/gi.test(m.body) ? m.body.match(/^[\\/!#.]/gi)[0] : config.PREFIX;
  const text = m.body.slice(prefix.length + 'voicechatbot'.length).trim();
  let responseMessage;
  if (text === 'on') { config.VOICE_CHATBOT = true; responseMessage = 'voicechatbot has been enabled.'; }
  else if (text === 'off') { config.VOICE_CHATBOT = false; responseMessage = 'voicechatbot has been disabled.'; }
  else { responseMessage = 'Usage:\n- `voicechatbot on`: Enable\n- `voicechatbot off`: Disable'; }
  try {
    await Matrix.sendMessage(m.from, { text: responseMessage }, { quoted: m });
  } catch (error) {
    console.error('Error processing voicechatbot:', error);
    await Matrix.sendMessage(m.from, { text: 'Error processing your request.' }, { quoted: m });
  }
});

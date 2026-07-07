import config from '../../config.cjs';

const getpp = async (m, sock) => {
  const prefix = config.PREFIX;
  const cmd = m.body.startsWith(prefix) ? m.body.slice(prefix.length).split(' ')[0].toLowerCase() : '';

  if (cmd === "getpp") {
    const fakeQuoted = {
      key: { fromMe: false, participant: `0@s.whatsapp.net`, remoteJid: 'status@broadcast' },
      message: {
        contactMessage: {
          displayName: `HANS_XMD`,
          vcard: `BEGIN:VCARD\nVERSION:3.0\nN:;HANS_XMD;;;\nFN:HANS_XMD\nitem1.TEL;waid=${m.sender.split('@')[0]}:${m.sender.split('@')[0]}\nitem1.X-ABLabel:Mobile\nEND:VCARD`,
        },
      },
    };

    await m.React('🖼️');

    let target = m.quoted?.participant || (m.isGroup ? m.quoted?.sender : m.from);
    if (!target) target = m.sender;

    let name = sock.getName ? await sock.getName(target) : target.split('@')[0];

    try {
      const pp = await sock.profilePictureUrl(target, 'image');

      await sock.sendMessage(m.from, {
        image: { url: pp },
        caption: `*Name:* ${name}`,
        contextInfo: {
          forwardingScore: 5,
          isForwarded: true,
          mentionedJid: [target],
          forwardedNewsletterMessageInfo: {
            newsletterName: "Hans-Xmd",
            newsletterJid: "120363352087070233@newsletter",
          },
        }
      }, { quoted: fakeQuoted });
    } catch (err) {
      await sock.sendMessage(m.from, {
        text: `❌ Couldn't fetch profile picture.`,
      }, { quoted: fakeQuoted });
    }
  }
};

export default getpp;

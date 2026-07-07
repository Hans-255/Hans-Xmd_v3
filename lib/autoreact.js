export const emojis = ['😀','😂','😍','🥰','😎','🤩','🔥','💯','👍','🎉','🌟','💫','⚡','🎶','😊','🥳','🤣','😆','🙌','🎊'];

export async function doReact(emoji, mek, gss) {
  try {
    await gss.sendMessage(mek.key.remoteJid, {
      react: { text: emoji, key: mek.key },
    });
  } catch (error) {
    console.error('Error sending auto reaction:', error);
  }
}

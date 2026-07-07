import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';

cmd({
  pattern: "cal",
  alias: ["calculater", "calc"],
  desc: "Calculator",
  category: "fun",
  react: "🔢",
}, async (m, gss) => {
  try {
    const text = m.text || '';
    let id = m.from;
    gss.math = gss.math ? gss.math : {};

    if (id in gss.math) {
      clearTimeout(gss.math[id][3]);
      delete gss.math[id];
      return m.reply('...');
    }

    let val = text
      .replace(/[^0-9\-\/+*×÷πEe()piPI.]/g, '')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/π|pi/gi, 'Math.PI')
      .replace(/e/gi, 'Math.E')
      .replace(/\/+/g, '/')
      .replace(/\++/g, '+')
      .replace(/-+/g, '-');

    let format = val
      .replace(/Math\.PI/g, 'π')
      .replace(/Math\.E/g, 'e')
      .replace(/\//g, '÷')
      .replace(/\*/g, '×');

    let result = (new Function('return ' + val))();

    if (isNaN(result)) throw new Error('example: 17+19');

    m.reply(`*${format}* = _${result}_`);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return m.reply('Invalid syntax. Please check your expression.');
    } else if (error instanceof Error) {
      return m.reply(error.message);
    }
  }
});

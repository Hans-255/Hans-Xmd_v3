import { cmd } from '../../lib/commandRegistry.js';
import config from '../../config.js';
import qrcode from 'qrcode';
import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';

cmd({
  pattern: "toqr",
  alias: ["makeqr", "qrcode"],
  desc: "Generate QR code",
  category: "converter",
  react: "📱",
}, async (m, gss) => {
  try {
    const text = m.text || '';

    if (!text) {
      return m.reply('Please include link or text!');
    }

    let qyuer = await qrcode.toDataURL(text, { scale: 8 });
    let data = Buffer.from(qyuer.replace('data:image/png;base64,', ''), 'base64');

    const pdfPath = path.join('./', `${Date.now()}.pdf`);
    const doc = new PDFDocument();
    const writeStream = fs.createWriteStream(pdfPath);
    doc.pipe(writeStream);

    doc.image(data, {
      fit: [500, 500],
      align: 'center',
      valign: 'center',
    });

    doc.end();

    writeStream.on('finish', async () => {
      const medi = fs.readFileSync(pdfPath);

      await gss.sendMessage(m.from, {
        document: medi,
        mimetype: 'application/pdf',
        fileName: 'QRCode.pdf',
      }, { quoted: m });

      fs.unlinkSync(pdfPath);
    });
  } catch (error) {
    console.error('Error:', error);
    m.reply('An error occurred while generating the QR code.');
  }
});

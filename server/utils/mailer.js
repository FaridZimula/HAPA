const nodemailer = require('nodemailer');

const SMTP_USER = process.env.SMTP_USER || 'faridzimula602@gmail.com';
const SMTP_PASS = process.env.SMTP_PASS || '';

function createTransporter() {
  if (!SMTP_PASS) return null;
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
}

async function sendAuthEmail({ to, subject, heading, bodyText, code }) {
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[HAPA Mailer - Demo Mode] To: ${to} | ${subject} | Code: ${code}`);
    return { sent: false, demoCode: code };
  }

  try {
    await transporter.sendMail({
      from: `"HAPA Uganda" <${SMTP_USER}>`,
      to,
      subject,
      html: `
        <div style="font-family: Poppins, Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
          <div style="background: #150089; color: #ffffff; padding: 20px 24px; text-align: center;">
            <h2 style="margin: 0; font-size: 20px;">HAPA Uganda</h2>
          </div>
          <div style="padding: 24px; color: #1f2937;">
            <h3 style="margin-top: 0; color: #150089;">${heading}</h3>
            <p style="font-size: 14px; line-height: 1.6;">${bodyText}</p>
            <div style="margin: 24px 0; text-align: center;">
              <span style="display: inline-block; background: #f0fdf4; border: 2px solid #20ce41; color: #150089; font-size: 28px; font-weight: 800; letter-spacing: 6px; padding: 12px 24px; border-radius: 10px;">
                ${code}
              </span>
            </div>
            <p style="font-size: 12px; color: #6b7280;">This code expires in 15 minutes. If you didn't request this, you can safely ignore this email.</p>
          </div>
        </div>
      `,
    });
    return { sent: true };
  } catch (err) {
    console.warn('[HAPA Mailer Warning]:', err.message);
    return { sent: false, demoCode: code };
  }
}

module.exports = { sendAuthEmail };


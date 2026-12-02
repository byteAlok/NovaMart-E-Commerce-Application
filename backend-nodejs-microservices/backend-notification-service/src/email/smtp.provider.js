import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

function getTransporter() {
  if (!env.email.smtp.host) {
    throw new Error('SMTP_HOST is required when EMAIL_PROVIDER=smtp');
  }

  if (!transporter) {
    const config = {
      host: env.email.smtp.host,
      port: env.email.smtp.port,
      secure: env.email.smtp.secure,
    };

    if (env.email.smtp.user && env.email.smtp.pass) {
      config.auth = {
        user: env.email.smtp.user,
        pass: env.email.smtp.pass,
      };
    }

    transporter = nodemailer.createTransport(config);
  }

  return transporter;
}

export const smtpProvider = {
  name: 'smtp',

  async sendEmail({ from, to, subject, text, html }) {
    const activeTransporter = getTransporter();
    const info = await activeTransporter.sendMail({
      from,
      to,
      subject,
      text,
      html,
    });

    return {
      provider: 'smtp',
      messageId: info.messageId,
    };
  },
};

import { env } from '../config/env.js';
import { consoleProvider } from './console.provider.js';
import { smtpProvider } from './smtp.provider.js';

function getProvider() {
  if (env.email.provider === 'smtp') {
    return smtpProvider;
  }
  return consoleProvider;
}

export const emailService = {
  getProviderName() {
    return getProvider().name;
  },

  async sendEmail({ to, subject, text, html }) {
    const provider = getProvider();
    return provider.sendEmail({
      from: env.email.from,
      to,
      subject,
      text,
      html,
    });
  },
};

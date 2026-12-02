import { logger } from '../utils/logger.js';

export const consoleProvider = {
  name: 'console',

  async sendEmail({ from, to, subject, text }) {
    logger.info('Console email dispatched', {
      provider: 'console',
      from,
      to,
      subject,
      preview: text,
    });

    return {
      provider: 'console',
      messageId: `console-${Date.now()}`,
    };
  },
};

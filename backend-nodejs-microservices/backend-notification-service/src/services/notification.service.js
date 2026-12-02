import crypto from 'node:crypto';
import { templateRepository } from '../repositories/template.repository.js';
import { notificationLogRepository } from '../repositories/notificationLog.repository.js';
import { cacheService } from '../cache/cache.service.js';
import { emailService } from '../email/email.service.js';
import { AppError } from '../middlewares/error.middleware.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderTemplate(templateStr, vars, { htmlEscape = false, rawKeys = new Set() } = {}) {
  return String(templateStr).replace(/\{\{(\w+)\}\}/g, (_match, key) => {
    const val = vars[key] ?? '';
    if (htmlEscape && !rawKeys.has(key)) {
      return escapeHtml(val);
    }
    return String(val);
  });
}

function buildPagination(page, limit, totalItems) {
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

async function getCachedTemplate(templateKey) {
  const template = await cacheService.getOrSet(
    `notification:template:${templateKey}`,
    () => templateRepository.findByKey(templateKey),
  );
  if (!template) {
    throw new AppError(500, 'INTERNAL_SERVER_ERROR', `Email template '${templateKey}' not found`);
  }
  return template;
}

export const notificationService = {
  async sendOtpEmail({ recipientEmail, recipientName, otp, expiresInMinutes }) {
    const template = await getCachedTemplate('otp_email');
    const vars = { recipientName, otp, expiresInMinutes };

    const subject = renderTemplate(template.subjectTemplate, vars);
    const text = renderTemplate(template.textTemplate, vars);
    const html = renderTemplate(template.htmlTemplate, vars, { htmlEscape: true });

    return this._dispatchAndLog({
      recipientEmail,
      notificationType: 'otp_email',
      subject,
      text,
      html,
      metadata: { expiresInMinutes },
    });
  },

  async sendOrderConfirmation({ recipientEmail, orderId, orderNumber, totalAmount, currency, items }) {
    const template = await getCachedTemplate('order_confirmation');

    const itemsHtml = items
      .map(
        (item) =>
          `<li>${escapeHtml(item.productTitle)} x ${Number(item.quantity)} — ${escapeHtml(currency)} ${Number(item.lineTotal ?? item.unitPrice * item.quantity).toFixed(2)}</li>`,
      )
      .join('');
    const itemsText = items
      .map(
        (item) =>
          `${item.productTitle} x ${Number(item.quantity)} (${currency} ${Number(item.lineTotal ?? item.unitPrice * item.quantity).toFixed(2)})`,
      )
      .join(', ');

    const vars = {
      orderNumber,
      totalAmount: Number(totalAmount).toFixed(2),
      currency,
      itemsHtml,
      itemsText,
    };

    const subject = renderTemplate(template.subjectTemplate, vars);
    const text = renderTemplate(template.textTemplate, vars);
    const html = renderTemplate(template.htmlTemplate, vars, {
      htmlEscape: true,
      rawKeys: new Set(['itemsHtml']),
    });

    return this._dispatchAndLog({
      recipientEmail,
      notificationType: 'order_confirmation',
      subject,
      text,
      html,
      metadata: { orderId, orderNumber, totalAmount, currency },
    });
  },

  async _dispatchAndLog({ recipientEmail, notificationType, subject, text, html, metadata }) {
    const providerName = emailService.getProviderName();
    const logId = crypto.randomUUID();

    try {
      const result = await emailService.sendEmail({
        to: recipientEmail,
        subject,
        text,
        html,
      });

      const logRecord = await notificationLogRepository.createLog({
        id: logId,
        recipientEmail,
        notificationType,
        subject,
        provider: result.provider || providerName,
        status: 'sent',
        metadata: { ...metadata, messageId: result.messageId },
      });

      return {
        logId: logRecord.id,
        recipientEmail: logRecord.recipientEmail,
        notificationType: logRecord.notificationType,
        provider: logRecord.provider,
        status: logRecord.status,
      };
    } catch (err) {
      await notificationLogRepository.createLog({
        id: logId,
        recipientEmail,
        notificationType,
        subject,
        provider: providerName,
        status: 'failed',
        errorMessage: err.message,
        metadata,
      });
      throw new AppError(502, 'BAD_GATEWAY', 'Failed to send notification email');
    }
  },

  async listLogs(queryParams) {
    const { items, totalItems } = await notificationLogRepository.findLogs(queryParams);
    return {
      items,
      pagination: buildPagination(queryParams.page, queryParams.limit, totalItems),
    };
  },
};

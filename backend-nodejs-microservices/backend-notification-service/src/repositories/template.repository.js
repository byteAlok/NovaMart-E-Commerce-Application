import mongoose from 'mongoose';

const emailTemplateSchema = new mongoose.Schema(
  {
    templateKey: {
      type: String,
      required: true,
      unique: true,
      enum: ['otp_email', 'order_confirmation'],
    },
    subjectTemplate: { type: String, required: true },
    htmlTemplate: { type: String, required: true },
    textTemplate: { type: String, required: true },
    variables: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
    collection: 'email_templates',
  },
);

const EmailTemplateModel =
  mongoose.models.EmailTemplate || mongoose.model('EmailTemplate', emailTemplateSchema);

export const DEFAULT_TEMPLATES = {
  otp_email: {
    templateKey: 'otp_email',
    subjectTemplate: 'Verify your email address (OTP: {{otp}})',
    htmlTemplate:
      '<h2>Email Verification</h2><p>Hello {{recipientName}},</p><p>Your verification code is <strong>{{otp}}</strong>. It expires in {{expiresInMinutes}} minutes.</p>',
    textTemplate:
      'Hello {{recipientName}}, your verification code is {{otp}}. It expires in {{expiresInMinutes}} minutes.',
    variables: ['recipientName', 'otp', 'expiresInMinutes'],
    isActive: true,
  },
  order_confirmation: {
    templateKey: 'order_confirmation',
    subjectTemplate: 'Order Confirmed: {{orderNumber}}',
    htmlTemplate:
      '<h2>Order Confirmation</h2><p>Your order <strong>{{orderNumber}}</strong> has been confirmed.</p><p>Total: <strong>{{currency}} {{totalAmount}}</strong></p><ul>{{itemsHtml}}</ul>',
    textTemplate:
      'Your order {{orderNumber}} has been confirmed. Total: {{currency}} {{totalAmount}}. Items: {{itemsText}}',
    variables: ['orderNumber', 'totalAmount', 'currency', 'itemsHtml', 'itemsText'],
    isActive: true,
  },
};

export const templateRepository = {
  async findByKey(templateKey) {
    const doc = await EmailTemplateModel.findOne({ templateKey, isActive: true }).lean();
    if (doc) return doc;
    return DEFAULT_TEMPLATES[templateKey] || null;
  },
};

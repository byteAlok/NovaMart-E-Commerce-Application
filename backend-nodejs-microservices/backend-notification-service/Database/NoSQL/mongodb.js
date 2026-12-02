// =============================================================================
// Notification Service MongoDB Initialization Script
// Database: ecommerce_notification_nosql
//
// Requirements:
// - MongoDB Server must be running on localhost:27017.
// - MongoDB Shell (mongosh) must be installed and available in PATH.
//
// Command:
// mongosh "mongodb://localhost:27017" --file "Database/NoSQL/mongodb.js" 
// =============================================================================

const dbName = 'ecommerce_notification_nosql';
const notifDb = db.getSiblingDB(dbName);

notifDb.createCollection('email_templates', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['templateKey', 'subjectTemplate', 'htmlTemplate', 'textTemplate'],
      properties: {
        templateKey: { enum: ['otp_email', 'order_confirmation'] },
        subjectTemplate: { bsonType: 'string' },
        htmlTemplate: { bsonType: 'string' },
        textTemplate: { bsonType: 'string' },
        isActive: { bsonType: 'bool' },
      },
    },
  },
});

notifDb.email_templates.createIndex({ templateKey: 1 }, { unique: true });

notifDb.email_templates.updateOne(
  { templateKey: 'otp_email' },
  {
    $setOnInsert: {
      templateKey: 'otp_email',
      subjectTemplate: 'Verify your email address (OTP: {{otp}})',
      htmlTemplate:
        '<h2>Email Verification</h2><p>Hello {{recipientName}},</p><p>Your verification code is <strong>{{otp}}</strong>. It expires in {{expiresInMinutes}} minutes.</p>',
      textTemplate:
        'Hello {{recipientName}}, your verification code is {{otp}}. It expires in {{expiresInMinutes}} minutes.',
      variables: ['recipientName', 'otp', 'expiresInMinutes'],
      isActive: true,
      updatedAt: new Date(),
    },
  },
  { upsert: true },
);

notifDb.email_templates.updateOne(
  { templateKey: 'order_confirmation' },
  {
    $setOnInsert: {
      templateKey: 'order_confirmation',
      subjectTemplate: 'Order Confirmed: {{orderNumber}}',
      htmlTemplate:
        '<h2>Order Confirmation</h2><p>Your order <strong>{{orderNumber}}</strong> has been confirmed.</p><p>Total: <strong>{{currency}} {{totalAmount}}</strong></p><ul>{{itemsHtml}}</ul>',
      textTemplate:
        'Your order {{orderNumber}} has been confirmed. Total: {{currency}} {{totalAmount}}. Items: {{itemsText}}',
      variables: ['orderNumber', 'totalAmount', 'currency', 'itemsHtml', 'itemsText'],
      isActive: true,
      updatedAt: new Date(),
    },
  },
  { upsert: true },
);

print('Notification Service MongoDB initialization complete.');

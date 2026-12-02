// =============================================================================
// Payment Service MongoDB Initialization Script
// Database: ecommerce_payment_nosql
//
// Requirements:
// - MongoDB Server must be running on localhost:27017.
// - MongoDB Shell (mongosh) must be installed and available in PATH.
//
// Command:
// mongosh "mongodb://localhost:27017" --file "Database/NoSQL/mongodb.js"
// =============================================================================

const dbName = 'ecommerce_payment_nosql';
const paymentDb = db.getSiblingDB(dbName);

paymentDb.createCollection('gateway_logs', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['paymentId', 'orderId', 'provider', 'requestPayload', 'responsePayload', 'statusCode'],
      properties: {
        paymentId: { bsonType: 'string' },
        orderId: { bsonType: 'string' },
        provider: { bsonType: 'string' },
        statusCode: { bsonType: ['int', 'double'] },
      },
    },
  },
});

paymentDb.gateway_logs.createIndex({ paymentId: 1 });
paymentDb.gateway_logs.createIndex({ orderId: 1 });

paymentDb.gateway_logs.updateOne(
  { paymentId: 'bb0e8400-e29b-41d4-a716-446655440077' },
  {
    $setOnInsert: {
      paymentId: 'bb0e8400-e29b-41d4-a716-446655440077',
      orderId: 'aa0e8400-e29b-41d4-a716-446655440099',
      provider: 'mock_gateway',
      requestPayload: { amount: 140.39, currency: 'USD', paymentMethod: 'card', simulateStatus: 'success' },
      responsePayload: { approved: true, gatewayReference: 'MOCK-PAY-900001' },
      statusCode: NumberInt(200),
      durationMs: NumberInt(5),
      createdAt: new Date(),
    },
  },
  { upsert: true },
);

print('Payment Service MongoDB initialization complete.');

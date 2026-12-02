// =============================================================================
// Order History Service MongoDB Initialization Script
// Database: ecommerce_order_history_nosql
//
// Requirements:
// - MongoDB Server must be running on localhost:27017.
// - MongoDB Shell (mongosh) must be installed and available in PATH.
//
// Command:
// mongosh "mongodb://localhost:27017" --file "Database/NoSQL/mongodb.js"
// =============================================================================

const dbName = 'ecommerce_order_history_nosql';
const historyDb = db.getSiblingDB(dbName);

historyDb.createCollection('activity_timeline', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['orderId', 'userId', 'eventType', 'actorService', 'description', 'occurredAt'],
      properties: {
        orderId: { bsonType: 'string' },
        userId: { bsonType: 'string' },
        eventType: { bsonType: 'string' },
        actorService: { bsonType: 'string' },
        description: { bsonType: 'string' },
        occurredAt: { bsonType: 'date' },
      },
    },
  },
});

historyDb.activity_timeline.createIndex({ orderId: 1, occurredAt: 1 });
historyDb.activity_timeline.createIndex({ userId: 1 });

const seedExists = historyDb.activity_timeline.countDocuments({
  orderId: 'aa0e8400-e29b-41d4-a716-446655440099',
});

if (seedExists === 0) {
  historyDb.activity_timeline.insertMany([
    {
      orderId: 'aa0e8400-e29b-41d4-a716-446655440099',
      userId: '550e8400-e29b-41d4-a716-446655440001',
      eventType: 'PAYMENT_SUCCEEDED',
      actorService: 'payment-service',
      description: 'Payment bb0e8400-e29b-41d4-a716-446655440077 succeeded via mock_gateway',
      metadata: { paymentMethod: 'card' },
      occurredAt: new Date(Date.now() - 2000),
    },
    {
      orderId: 'aa0e8400-e29b-41d4-a716-446655440099',
      userId: '550e8400-e29b-41d4-a716-446655440001',
      eventType: 'ORDER_CONFIRMED',
      actorService: 'checkout-service',
      description: 'Order ORD-20261201-100001 confirmed and notification sent',
      metadata: {},
      occurredAt: new Date(),
    },
  ]);
}

print('Order History Service MongoDB initialization complete.');

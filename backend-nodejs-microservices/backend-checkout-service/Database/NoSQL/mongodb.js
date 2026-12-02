// =============================================================================
// Checkout Service MongoDB Initialization Script
// Database: ecommerce_checkout_nosql
//
// Requirements:
// - MongoDB Server must be running on localhost:27017.
// - MongoDB Shell (mongosh) must be installed and available in PATH.
//
// Command:
// mongosh "mongodb://localhost:27017" --file "Database/NoSQL/mongodb.js" 
// =============================================================================

const dbName = 'ecommerce_checkout_nosql';
const checkoutDb = db.getSiblingDB(dbName);

checkoutDb.createCollection('checkout_sessions', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['sessionId', 'userId', 'items', 'totalAmount', 'status', 'expiresAt'],
      properties: {
        sessionId: { bsonType: 'string' },
        userId: { bsonType: 'string' },
        items: { bsonType: 'array' },
        totalAmount: { bsonType: ['int', 'double'] },
        status: { enum: ['initiated', 'completed', 'failed'] },
        expiresAt: { bsonType: 'date' },
      },
    },
  },
});

checkoutDb.checkout_sessions.createIndex({ sessionId: 1 }, { unique: true });
checkoutDb.checkout_sessions.createIndex({ userId: 1 });
checkoutDb.checkout_sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

checkoutDb.checkout_sessions.updateOne(
  { sessionId: '990e8400-e29b-41d4-a716-446655440050' },
  {
    $setOnInsert: {
      sessionId: '990e8400-e29b-41d4-a716-446655440050',
      userId: '550e8400-e29b-41d4-a716-446655440001',
      items: [
        {
          productId: '770e8400-e29b-41d4-a716-446655440010',
          sellerId: '660e8400-e29b-41d4-a716-446655440002',
          productTitle: 'Mechanical Wireless Keyboard',
          unitPrice: 129.99,
          quantity: NumberInt(1),
          lineTotal: 129.99,
        },
      ],
      subtotal: 129.99,
      taxAmount: 10.4,
      shippingFee: 0,
      totalAmount: 140.39,
      currency: 'USD',
      status: 'completed',
      orderId: 'aa0e8400-e29b-41d4-a716-446655440099',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
  { upsert: true },
);

print('Checkout Service MongoDB initialization complete.');

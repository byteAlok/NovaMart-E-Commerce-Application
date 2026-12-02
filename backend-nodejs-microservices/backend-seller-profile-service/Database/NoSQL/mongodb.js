// =============================================================================
// Seller Profile Service MongoDB Initialization Script
// Database: ecommerce_seller_profile_nosql
//
// Requirements:
// - MongoDB Server must be running on localhost:27017.
// - MongoDB Shell (mongosh) must be installed and available in PATH.
//
// Command:
// mongosh "mongodb://localhost:27017" --file "Database/NoSQL/mongodb.js"
// =============================================================================

const dbName = 'ecommerce_seller_profile_nosql';
const sellerDb = db.getSiblingDB(dbName);

sellerDb.createCollection('store_settings', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['sellerId'],
      properties: {
        sellerId: { bsonType: 'string' },
        returnPolicy: { bsonType: 'string' },
        shippingPolicy: { bsonType: 'string' },
        supportHours: { bsonType: 'string' },
        vacationMode: { bsonType: 'bool' },
        minOrderAmount: { bsonType: ['int', 'double'] },
      },
    },
  },
});

sellerDb.store_settings.createIndex({ sellerId: 1 }, { unique: true });

sellerDb.store_settings.updateOne(
  { sellerId: '660e8400-e29b-41d4-a716-446655440002' },
  {
    $setOnInsert: {
      sellerId: '660e8400-e29b-41d4-a716-446655440002',
      returnPolicy: '30-day hassle-free returns',
      shippingPolicy: 'Ships within 24 hours on business days',
      supportHours: 'Mon-Fri 9AM-6PM PST',
      vacationMode: false,
      minOrderAmount: 0,
      updatedAt: new Date(),
    },
  },
  { upsert: true },
);

print('Seller Profile Service MongoDB initialization complete.');

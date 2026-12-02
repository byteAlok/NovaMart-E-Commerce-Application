// =============================================================================
// Cart Service MongoDB Initialization Script
// Database: ecommerce_cart_nosql
//
// Requirements:
// - MongoDB Server must be running on localhost:27017.
// - MongoDB Shell (mongosh) must be installed and available in PATH.
//
// Command:
// mongosh "mongodb://localhost:27017" --file "Database/NoSQL/mongodb.js" 
// =============================================================================

const dbName = 'ecommerce_cart_nosql';
const cartDb = db.getSiblingDB(dbName);

cartDb.createCollection('temp_carts', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['guestId', 'items', 'expiresAt'],
      properties: {
        guestId: { bsonType: 'string' },
        items: { bsonType: 'array' },
        expiresAt: { bsonType: 'date' },
      },
    },
  },
});

cartDb.temp_carts.createIndex({ guestId: 1 }, { unique: true });
cartDb.temp_carts.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const futureExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
cartDb.temp_carts.updateOne(
  { guestId: '999e8400-e29b-41d4-a716-446655440999' },
  {
    $setOnInsert: {
      guestId: '999e8400-e29b-41d4-a716-446655440999',
      items: [
        {
          productId: '770e8400-e29b-41d4-a716-446655440011',
          sellerId: '660e8400-e29b-41d4-a716-446655440002',
          productTitle: 'Aluminum Laptop Riser Stand',
          productImage: null,
          unitPrice: 49.5,
          quantity: NumberInt(2),
          currency: 'USD',
        },
      ],
      expiresAt: futureExpiry,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
  { upsert: true },
);

print('Cart Service MongoDB initialization complete.');

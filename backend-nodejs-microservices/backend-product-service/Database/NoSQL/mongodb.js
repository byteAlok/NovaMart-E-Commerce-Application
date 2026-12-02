// =============================================================================
// Product Service MongoDB Initialization Script
// Database: ecommerce_product_nosql
//
// Requirements:
// - MongoDB Server must be running on localhost:27017.
// - MongoDB Shell (mongosh) must be installed and available in PATH.
//
// Command:
// mongosh "mongodb://localhost:27017" --file "Database/NoSQL/mongodb.js"
// =============================================================================

const dbName = 'ecommerce_product_nosql';
const productDb = db.getSiblingDB(dbName);

productDb.createCollection('reviews', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['productId', 'userId', 'userName', 'rating', 'title', 'comment'],
      properties: {
        productId: { bsonType: 'string' },
        userId: { bsonType: 'string' },
        userName: { bsonType: 'string' },
        rating: { bsonType: ['int', 'double'], minimum: 1, maximum: 5 },
        title: { bsonType: 'string' },
        comment: { bsonType: 'string' },
      },
    },
  },
});

productDb.reviews.createIndex({ productId: 1, userId: 1 }, { unique: true });
productDb.reviews.createIndex({ productId: 1, createdAt: -1 });

productDb.reviews.updateOne(
  {
    productId: '770e8400-e29b-41d4-a716-446655440010',
    userId: '550e8400-e29b-41d4-a716-446655440001',
  },
  {
    $setOnInsert: {
      productId: '770e8400-e29b-41d4-a716-446655440010',
      userId: '550e8400-e29b-41d4-a716-446655440001',
      userName: 'buyer',
      rating: NumberInt(5),
      title: 'Outstanding build quality',
      comment: 'Tactile switches feel crisp and wireless latency is imperceptible.',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
  { upsert: true },
);

print('Product Service MongoDB initialization complete.');

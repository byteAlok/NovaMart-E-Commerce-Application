// =============================================================================
// User Profile Service MongoDB Initialization Script
// Database: ecommerce_user_profile_nosql
//
// Requirements:
// - MongoDB Server must be running on localhost:27017.
// - MongoDB Shell (mongosh) must be installed and available in PATH.
//
// Command:
// mongosh "mongodb://localhost:27017" --file "Database/NoSQL/mongodb.js"
// =============================================================================

const dbName = 'ecommerce_user_profile_nosql';
const profileDb = db.getSiblingDB(dbName);

profileDb.createCollection('preferences', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId'],
      properties: {
        userId: { bsonType: 'string' },
        language: { bsonType: 'string' },
        currency: { bsonType: 'string' },
        emailNotifications: { bsonType: 'bool' },
        smsNotifications: { bsonType: 'bool' },
        marketingOptIn: { bsonType: 'bool' },
      },
    },
  },
});

profileDb.preferences.createIndex({ userId: 1 }, { unique: true });

profileDb.preferences.updateOne(
  { userId: '550e8400-e29b-41d4-a716-446655440001' },
  {
    $setOnInsert: {
      userId: '550e8400-e29b-41d4-a716-446655440001',
      language: 'en',
      currency: 'USD',
      emailNotifications: true,
      smsNotifications: false,
      marketingOptIn: false,
      updatedAt: new Date(),
    },
  },
  { upsert: true },
);

print('User Profile Service MongoDB initialization complete.');

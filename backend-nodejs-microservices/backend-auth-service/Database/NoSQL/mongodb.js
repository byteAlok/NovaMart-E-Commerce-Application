// =============================================================================
// Auth Service MongoDB Initialization Script
// Database: ecommerce_auth_nosql
//
// Requirements:
// - MongoDB Server must be running on localhost:27017.
// - MongoDB Shell (mongosh) must be installed and available in PATH.
//
// Command:
// mongosh "mongodb://localhost:27017" --file "Database/NoSQL/mongodb.js" 
// =============================================================================

const dbName = 'ecommerce_auth_nosql';
const authDb = db.getSiblingDB(dbName);

// Create collections with schema validation if they do not exist
authDb.createCollection('sessions', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'tokenId', 'role', 'expiresAt'],
      properties: {
        userId: { bsonType: 'string' },
        tokenId: { bsonType: 'string' },
        role: { enum: ['user', 'seller'] },
        userAgent: { bsonType: 'string' },
        ipAddress: { bsonType: 'string' },
        isRevoked: { bsonType: 'bool' },
        expiresAt: { bsonType: 'date' },
      },
    },
  },
});

authDb.createCollection('otps', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'email', 'otpHash', 'purpose', 'expiresAt'],
      properties: {
        userId: { bsonType: 'string' },
        email: { bsonType: 'string' },
        otpHash: { bsonType: 'string' },
        purpose: { enum: ['email_verification'] },
        attempts: { bsonType: 'int' },
        maxAttempts: { bsonType: 'int' },
        lastSentAt: { bsonType: 'date' },
        expiresAt: { bsonType: 'date' },
      },
    },
  },
});

// Indexes & TTL rules
authDb.sessions.createIndex({ tokenId: 1 }, { unique: true });
authDb.sessions.createIndex({ userId: 1 });
authDb.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

authDb.otps.createIndex({ email: 1, purpose: 1 });
authDb.otps.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Seed sample session & OTP records
const futureExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

authDb.sessions.updateOne(
  { tokenId: 'seed-session-0001' },
  {
    $setOnInsert: {
      userId: '550e8400-e29b-41d4-a716-446655440001',
      tokenId: 'seed-session-0001',
      role: 'user',
      userAgent: 'SeedScript/1.0',
      ipAddress: '127.0.0.1',
      isRevoked: false,
      expiresAt: futureExpiry,
      createdAt: new Date(),
    },
  },
  { upsert: true },
);

authDb.otps.updateOne(
  { email: 'unverified.buyer@example.com', purpose: 'email_verification' },
  {
    $setOnInsert: {
      userId: '550e8400-e29b-41d4-a716-446655440003',
      email: 'unverified.buyer@example.com',
      otpHash: '0000000000000000000000000000000000000000000000000000000000000000',
      purpose: 'email_verification',
      attempts: NumberInt(0),
      maxAttempts: NumberInt(5),
      lastSentAt: new Date(),
      expiresAt: otpExpiry,
      createdAt: new Date(),
    },
  },
  { upsert: true },
);

print('Auth Service MongoDB initialization complete.');

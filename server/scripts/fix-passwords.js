/**
 * Script to hash existing plain text passwords in the database
 * Run with: node scripts/fix-passwords.js
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/dashboard-builder';
const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10);

async function fixPasswords() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected successfully');

    const db = mongoose.connection.db;
    const dashboards = await db.collection('dashboards').find({
      visibility: 'password-protected',
      password: { $exists: true, $ne: null }
    }).toArray();

    console.log(`Found ${dashboards.length} password-protected dashboards`);

    let fixed = 0;
    let skipped = 0;

    for (const dashboard of dashboards) {
      // Check if password is already hashed (bcrypt hashes start with $2a$, $2b$, or $2y$)
      if (dashboard.password && dashboard.password.startsWith('$2')) {
        console.log(`✓ Dashboard "${dashboard.name}" already has hashed password - skipping`);
        skipped++;
        continue;
      }

      // Hash the plain text password
      const hashedPassword = await bcrypt.hash(dashboard.password, SALT_ROUNDS);
      
      await db.collection('dashboards').updateOne(
        { _id: dashboard._id },
        { $set: { password: hashedPassword } }
      );

      console.log(`✓ Fixed password for dashboard: "${dashboard.name}"`);
      fixed++;
    }

    console.log('\n=== Summary ===');
    console.log(`Fixed: ${fixed} dashboards`);
    console.log(`Skipped: ${skipped} dashboards (already hashed)`);
    console.log(`Total: ${dashboards.length} dashboards`);

    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixPasswords();

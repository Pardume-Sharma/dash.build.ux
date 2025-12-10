const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/dashboard-builder';

async function testPassword() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB\n');

    const dashboard = await mongoose.connection.db.collection('dashboards').findOne({ 
      slug: 'my-analytics-dashboard' 
    });

    if (!dashboard) {
      console.log('Dashboard not found');
      process.exit(1);
    }

    console.log('Dashboard:', dashboard.name);
    console.log('Visibility:', dashboard.visibility);
    console.log('Has password:', !!dashboard.password);
    console.log('Password hash:', dashboard.password);
    console.log('Hash starts with $2:', dashboard.password?.startsWith('$2'));
    
    console.log('\n--- Testing Passwords ---');
    
    const testPasswords = ['pass', 'test', 'password', 'mypassword'];
    
    for (const testPass of testPasswords) {
      const isValid = await bcrypt.compare(testPass, dashboard.password || '');
      console.log(`Password "${testPass}": ${isValid ? '✓ CORRECT' : '✗ incorrect'}`);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

testPassword();

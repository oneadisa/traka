#!/usr/bin/env node

/**
 * Clear Demo Data Script
 * 
 * This script clears all demo data from the expense tracker app.
 * 
 * Usage:
 *   node scripts/clear-demo-data.js
 *   npm run clear-demo-data
 */

const fs = require('fs');
const path = require('path');

// Storage keys
const STORAGE_KEYS = [
  'userData',
  'currentUser',
  'usersList',
  'seenOnboarding',
  'expenses',
  'categories',
  'settings',
  'budgets',
  'filters',
  'user',
  'pin',
];

const main = async () => {
  try {
    console.log('🧹 Starting demo data cleanup...');
    console.log('');
    
    const demoDataDir = path.join(__dirname, '..', 'demo-data');
    let removedCount = 0;
    
    // Check if demo-data directory exists
    if (!fs.existsSync(demoDataDir)) {
      console.log('ℹ️  No demo data directory found. Nothing to clear.');
      return;
    }
    
    // Remove each storage file
    for (const key of STORAGE_KEYS) {
      const filePath = path.join(demoDataDir, `${key}.json`);
      
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`🗑️  Removed ${key}.json`);
        removedCount++;
      }
    }
    
    // Remove the demo-data directory if empty
    try {
      fs.rmdirSync(demoDataDir);
      console.log('🗑️  Removed demo-data directory');
    } catch (error) {
      // Directory not empty or other error, that's fine
    }
    
    console.log('');
    console.log(`✅ Demo data cleared successfully!`);
    console.log(`📊 Removed ${removedCount} files`);
    console.log('');
    console.log('🔄 Your app will now start with empty data.');
    
  } catch (error) {
    console.error('❌ Error clearing demo data:', error);
    process.exit(1);
  }
};

// Run the script
if (require.main === module) {
  main();
}

module.exports = { main };

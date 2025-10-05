#!/usr/bin/env node

/**
 * Demo Data Generation Script
 * 
 * This script generates realistic demo data for the expense tracker app.
 * 
 * Usage:
 *   node scripts/generate-demo-data.js
 *   npm run generate-demo-data
 */

const fs = require('fs');
const path = require('path');

// Mock nanoid
const nanoid = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 21; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Demo user
const DEMO_USER = {
  uid: 'demo_user_12345',
  email: 'demo@expensetracker.com',
  authType: 'local'
};

// Categories
const CATEGORIES = [
  { id: 'cat_food_drinks', name: "Food & Drinks", icon: "restaurant-outline", color: "#FF6B6B" },
  { id: 'cat_transportation', name: "Transportation", icon: "car-outline", color: "#4ECDC4" },
  { id: 'cat_shopping', name: "Shopping", icon: "bag-outline", color: "#45B7D1" },
  { id: 'cat_entertainment', name: "Entertainment", icon: "film-outline", color: "#96CEB4" },
  { id: 'cat_bills_utilities', name: "Bills & Utilities", icon: "receipt-outline", color: "#FFEAA7" },
  { id: 'cat_healthcare', name: "Healthcare", icon: "medical-outline", color: "#DDA0DD" },
  { id: 'cat_education', name: "Education", icon: "school-outline", color: "#98D8C8" },
  { id: 'cat_travel', name: "Travel", icon: "airplane-outline", color: "#F7DC6F" },
  { id: 'cat_other', name: "Other", icon: "ellipsis-horizontal-outline", color: "#BB8FCE" },
];

// Expense templates
const EXPENSE_TEMPLATES = {
  'cat_food_drinks': [
    { title: "Lunch at McDonald's", amount: 2500, paymentMethod: "card" },
    { title: "Coffee at Starbucks", amount: 1200, paymentMethod: "card" },
    { title: "Grocery shopping", amount: 15000, paymentMethod: "card" },
    { title: "Dinner at restaurant", amount: 8500, paymentMethod: "card" },
    { title: "Street food", amount: 800, paymentMethod: "cash" },
    { title: "Pizza delivery", amount: 4500, paymentMethod: "card" },
  ],
  'cat_transportation': [
    { title: "Uber ride", amount: 1800, paymentMethod: "card" },
    { title: "Bolt ride", amount: 2200, paymentMethod: "card" },
    { title: "Bus fare", amount: 150, paymentMethod: "cash" },
    { title: "Fuel for car", amount: 15000, paymentMethod: "card" },
    { title: "Parking fee", amount: 500, paymentMethod: "cash" },
  ],
  'cat_shopping': [
    { title: "New shirt", amount: 8000, paymentMethod: "card" },
    { title: "Sneakers", amount: 25000, paymentMethod: "card" },
    { title: "Electronics", amount: 45000, paymentMethod: "card" },
    { title: "Books", amount: 12000, paymentMethod: "card" },
  ],
  'cat_entertainment': [
    { title: "Movie tickets", amount: 4000, paymentMethod: "card" },
    { title: "Netflix subscription", amount: 3600, paymentMethod: "card" },
    { title: "Video game", amount: 15000, paymentMethod: "card" },
    { title: "Concert tickets", amount: 25000, paymentMethod: "card" },
  ],
  'cat_bills_utilities': [
    { title: "Electricity bill", amount: 15000, paymentMethod: "card" },
    { title: "Internet subscription", amount: 12000, paymentMethod: "card" },
    { title: "Rent", amount: 120000, paymentMethod: "transfer" },
    { title: "Phone bill", amount: 5000, paymentMethod: "card" },
  ],
  'cat_healthcare': [
    { title: "Doctor consultation", amount: 15000, paymentMethod: "card" },
    { title: "Pharmacy", amount: 8000, paymentMethod: "card" },
    { title: "Dental checkup", amount: 25000, paymentMethod: "card" },
  ],
  'cat_education': [
    { title: "Online course", amount: 25000, paymentMethod: "card" },
    { title: "Tuition fee", amount: 150000, paymentMethod: "transfer" },
    { title: "Textbooks", amount: 18000, paymentMethod: "card" },
  ],
  'cat_travel': [
    { title: "Flight ticket", amount: 85000, paymentMethod: "card" },
    { title: "Hotel booking", amount: 45000, paymentMethod: "card" },
    { title: "Travel insurance", amount: 12000, paymentMethod: "card" },
  ],
  'cat_other': [
    { title: "ATM withdrawal fee", amount: 100, paymentMethod: "card" },
    { title: "Charity donation", amount: 5000, paymentMethod: "card" },
    { title: "Tips", amount: 1000, paymentMethod: "cash" },
  ],
};

// Helper functions
const getRandomDate = () => {
  const now = new Date();
  const threeMonthsAgo = new Date(now.getTime() - (90 * 24 * 60 * 60 * 1000));
  const randomTime = threeMonthsAgo.getTime() + Math.random() * (now.getTime() - threeMonthsAgo.getTime());
  return new Date(randomTime).toISOString();
};

const getRandomAmount = (baseAmount) => {
  const variation = 0.2;
  const minAmount = baseAmount * (1 - variation);
  const maxAmount = baseAmount * (1 + variation);
  return Math.round(minAmount + Math.random() * (maxAmount - minAmount));
};

const getRandomNotes = () => {
  const notes = ["Quick purchase", "Monthly expense", "Work related", "Personal use", "Emergency purchase"];
  return Math.random() < 0.3 ? notes[Math.floor(Math.random() * notes.length)] : undefined;
};

const getRandomTags = (categoryId) => {
  const tagMap = {
    'cat_food_drinks': ['lunch', 'dinner', 'snacks'],
    'cat_transportation': ['work', 'personal'],
    'cat_shopping': ['clothing', 'electronics'],
    'cat_entertainment': ['movies', 'music'],
    'cat_bills_utilities': ['monthly', 'recurring'],
    'cat_healthcare': ['medical', 'prescription'],
    'cat_education': ['course', 'books'],
    'cat_travel': ['vacation', 'business'],
    'cat_other': ['misc', 'unexpected'],
  };
  
  const availableTags = tagMap[categoryId] || ['general'];
  const numTags = Math.floor(Math.random() * 2) + 1;
  const selectedTags = [];
  
  for (let i = 0; i < numTags; i++) {
    const tag = availableTags[Math.floor(Math.random() * availableTags.length)];
    if (!selectedTags.includes(tag)) {
      selectedTags.push(tag);
    }
  }
  
  return selectedTags.length > 0 ? selectedTags : undefined;
};

const generateExpenses = () => {
  const expenses = [];
  const now = new Date().toISOString();
  const totalExpenses = 100 + Math.floor(Math.random() * 50); // 100-150 expenses
  
  console.log(`📊 Generating ${totalExpenses} expenses...`);
  
  for (let i = 0; i < totalExpenses; i++) {
    const categoryIds = Object.keys(EXPENSE_TEMPLATES);
    const randomCategoryId = categoryIds[Math.floor(Math.random() * categoryIds.length)];
    const templates = EXPENSE_TEMPLATES[randomCategoryId];
    const template = templates[Math.floor(Math.random() * templates.length)];
    
    expenses.push({
      id: nanoid(),
      title: template.title,
      amount: getRandomAmount(template.amount),
      currency: 'NGN',
      categoryId: randomCategoryId,
      date: getRandomDate(),
      notes: getRandomNotes(),
      paymentMethod: template.paymentMethod,
      tags: getRandomTags(randomCategoryId),
      createdAt: now,
      updatedAt: now,
    });
  }
  
  return expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

const generateBudgets = () => {
  const now = new Date();
  return [
    {
      id: nanoid(),
      period: "monthly",
      amount: 50000,
      categoryId: 'cat_food_drinks',
      startDate: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
      endDate: new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString(),
    },
    {
      id: nanoid(),
      period: "monthly",
      amount: 30000,
      categoryId: 'cat_transportation',
      startDate: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
      endDate: new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString(),
    },
  ];
};

// Main function
const main = async () => {
  try {
    console.log('🚀 Starting demo data generation...');
    console.log('');
    
    const expenses = generateExpenses();
    const budgets = generateBudgets();
    const now = new Date().toISOString();
    
    console.log(`📋 Generating ${budgets.length} budgets...`);
    
    const userData = {
      userId: DEMO_USER.uid,
      expenses,
      categories: CATEGORIES.map((cat, index) => ({
        ...cat,
        isDefault: true,
        order: index + 1,
      })),
      settings: {
        currency: 'NGN',
        firstDayOfWeek: 1,
        theme: 'dark',
        reminderEnabled: true,
        reminderTime: '20:00',
        reminderMessage: "Don't forget to log your expenses today!",
        biometricLock: false,
        exportFormat: 'pdf',
      },
      budgets,
      lastUpdated: now,
    };
    
    // Save to files for reference
    const demoDataDir = path.join(__dirname, '..', 'demo-data');
    if (!fs.existsSync(demoDataDir)) {
      fs.mkdirSync(demoDataDir, { recursive: true });
    }
    
    fs.writeFileSync(
      path.join(demoDataDir, 'userData.json'),
      JSON.stringify({ [DEMO_USER.uid]: userData }, null, 2)
    );
    fs.writeFileSync(
      path.join(demoDataDir, 'currentUser.json'),
      JSON.stringify(DEMO_USER, null, 2)
    );
    fs.writeFileSync(
      path.join(demoDataDir, 'usersList.json'),
      JSON.stringify([DEMO_USER], null, 2)
    );
    fs.writeFileSync(
      path.join(demoDataDir, 'seenOnboarding.json'),
      JSON.stringify('true', null, 2)
    );
    
    console.log('');
    console.log('✅ Demo data generated successfully!');
    console.log(`📊 Generated ${expenses.length} expenses`);
    console.log(`📋 Generated ${budgets.length} budgets`);
    console.log(`🏷️ Generated ${CATEGORIES.length} categories`);
    console.log('👤 Demo user: demo@expensetracker.com');
    console.log('');
    console.log('📁 Demo data saved to: ./demo-data/');
    console.log('');
    console.log('🔄 To use this data:');
    console.log('1. Use the DemoData component in your app');
    console.log('2. Or manually copy the JSON files to AsyncStorage');
    console.log('');
    
    // Generate summary
    const categoryTotals = {};
    expenses.forEach(expense => {
      const category = CATEGORIES.find(cat => cat.id === expense.categoryId);
      const categoryName = category ? category.name : 'Unknown';
      categoryTotals[categoryName] = (categoryTotals[categoryName] || 0) + expense.amount;
    });
    
    console.log('📈 Expense summary by category:');
    Object.entries(categoryTotals)
      .sort(([,a], [,b]) => b - a)
      .forEach(([category, total]) => {
        console.log(`   ${category}: ₦${total.toLocaleString()}`);
      });
    
    const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    console.log(`   Total: ₦${totalAmount.toLocaleString()}`);
    
  } catch (error) {
    console.error('❌ Error generating demo data:', error);
    process.exit(1);
  }
};

// Run the script
if (require.main === module) {
  main();
}

module.exports = { main };
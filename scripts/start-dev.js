#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Traka Development Environment...\n');

// Start the demo server
console.log('📡 Starting demo server...');
const serverProcess = spawn('node', ['server.js'], {
  cwd: path.join(__dirname, '..', 'server'),
  stdio: 'pipe'
});

serverProcess.stdout.on('data', (data) => {
  console.log(`[SERVER] ${data.toString().trim()}`);
});

serverProcess.stderr.on('data', (data) => {
  console.error(`[SERVER ERROR] ${data.toString().trim()}`);
});

// Start Expo development server
console.log('📱 Starting Expo development server...');
const expoProcess = spawn('npx', ['expo', 'start'], {
  cwd: path.join(__dirname, '..'),
  stdio: 'pipe'
});

expoProcess.stdout.on('data', (data) => {
  console.log(`[EXPO] ${data.toString().trim()}`);
});

expoProcess.stderr.on('data', (data) => {
  console.error(`[EXPO ERROR] ${data.toString().trim()}`);
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down development environment...');
  
  serverProcess.kill('SIGINT');
  expoProcess.kill('SIGINT');
  
  setTimeout(() => {
    process.exit(0);
  }, 1000);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  serverProcess.kill('SIGINT');
  expoProcess.kill('SIGINT');
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  serverProcess.kill('SIGINT');
  expoProcess.kill('SIGINT');
  process.exit(1);
});

console.log('\n✅ Development environment started!');
console.log('📋 Available services:');
console.log('   - Demo Server: http://localhost:3001');
console.log('   - Expo DevTools: Check terminal for URL');
console.log('\n💡 Press Ctrl+C to stop both services\n');

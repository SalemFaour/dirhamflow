#!/usr/bin/env node

/**
 * Debug script for InvoiceX Gemini API integration
 * Run with: node debug-api.js
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔍 InvoiceX Gemini API Debug Utility\n');
console.log('=' .repeat(50));

// Check 1: Environment variables
console.log('\n1️⃣  Environment Variables');
console.log('-'.repeat(50));

const envPath = path.join(__dirname, '.env');
const envLocalPath = path.join(__dirname, '.env.local');

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  const hasKey = envContent.includes('GEMINI_API_KEY=');
  const keyValue = envContent.match(/GEMINI_API_KEY=([^\n]*)/);
  
  console.log('✅ .env file found');
  if (hasKey && keyValue) {
    const key = keyValue[1];
    const masked = key.replace(/(.{6}).*(.{6})/, '$1....$2');
    console.log(`   Key set: ${masked}`);
    if (key === 'YOUR_GEMINI_API_KEY_HERE') {
      console.log('   ⚠️  WARNING: Key is placeholder! Replace with actual key.');
    } else if (key.startsWith('AIz')) {
      console.log('   ✅ Key looks valid (starts with AIz)');
    }
  } else {
    console.log('   ❌ GEMINI_API_KEY not found');
  }
} else {
  console.log('❌ .env file NOT found');
}

// Check 2: API files
console.log('\n2️⃣  API Files');
console.log('-'.repeat(50));

const chatPath = path.join(__dirname, 'api', 'chat.js');
const analysisPath = path.join(__dirname, 'api', 'analysis.js');

if (fs.existsSync(chatPath)) {
  console.log('✅ api/chat.js exists');
  const content = fs.readFileSync(chatPath, 'utf-8');
  if (content.includes('gemini-2.5-flash-lite')) {
    console.log('   ✅ Using Gemini 2.5 Flash-Lite');
  }
  if (content.includes('Access-Control-Allow-Origin')) {
    console.log('   ✅ CORS headers present');
  }
} else {
  console.log('❌ api/chat.js NOT found');
}

if (fs.existsSync(analysisPath)) {
  console.log('✅ api/analysis.js exists');
  const content = fs.readFileSync(analysisPath, 'utf-8');
  if (content.includes('gemini-2.5-flash-lite')) {
    console.log('   ✅ Using Gemini 2.5 Flash-Lite');
  }
  if (content.includes('Access-Control-Allow-Origin')) {
    console.log('   ✅ CORS headers present');
  }
} else {
  console.log('❌ api/analysis.js NOT found');
}

// Check 3: Configuration files
console.log('\n3️⃣  Configuration Files');
console.log('-'.repeat(50));

const packagePath = path.join(__dirname, 'package.json');
const vercelPath = path.join(__dirname, 'vercel.json');

if (fs.existsSync(packagePath)) {
  console.log('✅ package.json exists');
} else {
  console.log('❌ package.json NOT found');
}

if (fs.existsSync(vercelPath)) {
  console.log('✅ vercel.json exists');
  const vercelConfig = JSON.parse(fs.readFileSync(vercelPath, 'utf-8'));
  if (vercelConfig.functions) {
    console.log('   ✅ Functions configuration present');
  }
} else {
  console.log('❌ vercel.json NOT found');
}

// Check 4: Frontend files
console.log('\n4️⃣  Frontend Files');
console.log('-'.repeat(50));

const marketplacePath = path.join(__dirname, 'marketplace.html');
if (fs.existsSync(marketplacePath)) {
  const content = fs.readFileSync(marketplacePath, 'utf-8');
  const chatCalls = (content.match(/fetch.*\/api\/chat/g) || []).length;
  const analysisCalls = (content.match(/fetch.*\/api\/analysis/g) || []).length;
  
  console.log('✅ marketplace.html exists');
  console.log(`   API calls: ${chatCalls} to /api/chat, ${analysisCalls} to /api/analysis`);
} else {
  console.log('❌ marketplace.html NOT found');
}

// Summary
console.log('\n' + '='.repeat(50));
console.log('\n📋 TROUBLESHOOTING STEPS:\n');

const issues = [];

if (!fs.existsSync(envPath)) {
  issues.push('1. Create .env file with GEMINI_API_KEY');
}
if (fs.existsSync(envPath) && fs.readFileSync(envPath, 'utf-8').includes('YOUR_GEMINI_API_KEY_HERE')) {
  issues.push('1. Replace placeholder API key in .env with real key');
}
if (!fs.existsSync(chatPath)) {
  issues.push('2. Restore api/chat.js file');
}
if (!fs.existsSync(analysisPath)) {
  issues.push('2. Restore api/analysis.js file');
}
if (!fs.existsSync(vercelPath)) {
  issues.push('3. Create vercel.json configuration');
}

if (issues.length === 0) {
  console.log('✅ All checks passed! You should be ready to go.\n');
  console.log('Next steps:');
  console.log('  1. npm install');
  console.log('  2. npm run dev');
  console.log('  3. Open http://localhost:3000 in browser');
} else {
  issues.forEach(issue => console.log(`⚠️  ${issue}`));
}

console.log('\n' + '='.repeat(50) + '\n');
// Test script to verify Gemini API integration
// Run with: node test-gemini.mjs

import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';

const API_KEY = 'AIzaSyCGCcZtET_APwqaxlfOHUhnGNZtSguMeg0';

async function testGemini() {
    console.log('Testing Gemini API...');

    try {
        const genAI = new GoogleGenerativeAI(API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        console.log('Model initialized successfully');

        // Create a simple test with text only first
        const prompt = "Say 'Hello, I am working!' if you can read this.";
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log('✅ API Response:', text);
        console.log('✅ Gemini API is working correctly!');

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('Full error:', error);
    }
}

testGemini();

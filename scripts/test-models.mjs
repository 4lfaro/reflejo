
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env.local') });

async function listModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error('ERROR: No GEMINI_API_KEY found in .env.local');
        process.exit(1);
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    console.log('--- Checking API v1beta ---');
    try {
        const v1beta = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }, { apiVersion: 'v1beta' });
        // This is a bit of a hack to get the list using the internal fetch or similar if possible, 
        // but the standard SDK doesn't have a direct listModels method on genAI object easily exported in this version without deeper imports.
        // Let's use fetch directly.
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();
        console.log(JSON.stringify(data, null, 2));
    } catch (e) {
        console.error('Error listing v1beta:', e.message);
    }

    console.log('\n--- Checking API v1 ---');
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`);
        const data = await response.json();
        console.log(JSON.stringify(data, null, 2));
    } catch (e) {
        console.error('Error listing v1:', e.message);
    }
}

listModels();

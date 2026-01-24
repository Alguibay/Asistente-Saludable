// Test script to list available Gemini models
const API_KEY = 'AIzaSyCGCcZtET_APwqaxlfOHUhnGNZtSguMeg0';

async function listModels() {
    console.log('Listing available Gemini models...');
    console.log('API Key:', API_KEY.substring(0, 20) + '...\n');

    try {
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + API_KEY);
        const data = await response.json();

        if (data.error) {
            console.error('❌ API Error:', JSON.stringify(data.error, null, 2));
        } else if (data.models) {
            console.log('✅ Available models:\n');
            data.models.forEach(model => {
                console.log(`📦 ${model.name}`);
                if (model.supportedGenerationMethods) {
                    console.log(`   Methods: ${model.supportedGenerationMethods.join(', ')}`);
                }
                console.log('');
            });
        } else {
            console.log('Response:', JSON.stringify(data, null, 2));
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

listModels();

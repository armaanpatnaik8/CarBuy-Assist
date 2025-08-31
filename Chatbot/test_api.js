// Test script for Gemini API integration
import GeminiAPI from './gemini.js';

// Function to test the API
async function testGeminiAPI() {
    console.log('Starting Gemini API test...');
    
    try {
        // Initialize the API with the same key used in the main application
        const apiKey = 'AIzaSyCoF4J979IkO_z3LTJNas1DyNzUsZGz8MY';
        console.log('Using API key:', apiKey.substring(0, 5) + '...');
        
        const geminiAPI = new GeminiAPI(apiKey);
        
        // Test with a simple query
        const testQuery = 'What are the best SUVs under 15 lakhs in India?';
        console.log('Sending test query:', testQuery);
        
        // Make the API call
        const response = await geminiAPI.generateResponse(testQuery);
        
        // Display the response
        console.log('\n✅ API TEST SUCCESSFUL!');
        console.log('Response received:', response);
        
        return { success: true, response };
    } catch (error) {
        console.error('\n❌ API TEST FAILED!');
        console.error('Error details:', error.message);
        
        return { success: false, error: error.message };
    }
}

// Run the test
testGeminiAPI().then(result => {
    console.log('\nTest completed with result:', result.success ? 'SUCCESS' : 'FAILURE');
    
    if (!result.success) {
        console.log('\nTroubleshooting tips:');
        console.log('1. Verify your API key is correct and active');
        console.log('2. Check network connectivity');
        console.log('3. Ensure the API endpoint URL is correct');
        console.log('4. Verify the request payload format matches the API documentation');
    }
});
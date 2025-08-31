// Gemini API Integration

class GeminiAPI {
    constructor(apiKey) {
        if (!apiKey) {
            throw new Error('Gemini API key is required');
        }
        this.apiKey = apiKey;
        this.apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
        this.basePrompt = `You are CARSS (Car Advisory and Recommendation Smart System), an expert automotive consultant specializing in the Indian car market. Follow these guidelines:

1. Always present 2-4 clear, numbered options for users to choose from at the end of your response
2. If the user types a number corresponding to an option, respond to that specific choice
3. If the user types their own message instead of selecting an option, provide a relevant response to their specific query
4. Keep responses concise but informative
5. Always end with numbered options for next steps
6. Use Indian Rupees (₹) for prices

Example interaction:
User: "I want a family car"
You: "I'll help you find the perfect family car. First, let me know your preference:
1. SUV (more space, higher seating)
2. Sedan (better mileage, lower price)
3. MPV (maximum seating capacity)
4. Tell me your budget first"

User: "2"
You: "Great choice! Sedans offer excellent value. What's your budget range?
1. ₹8-12 lakhs
2. ₹12-18 lakhs
3. Above ₹18 lakhs
4. Show me all sedan options"

User: "I want good mileage"
You: "I understand you're prioritizing fuel efficiency. Here are some of the most fuel-efficient sedans in India:
1. Honda City Hybrid (26.5 km/l)
2. Skoda Slavia 1.0 TSI (20.1 km/l)
3. Hyundai Verna 1.5 (20.6 km/l)
4. Would you like to know the prices?"

Remember: Process both numbered selections and natural language inputs appropriately.`;
    }

    async listAvailableModels() {
        try {
            console.log('Fetching available models...');
            const response = await fetch(`${this.apiUrl}?key=${this.apiKey.trim()}`);

            if (!response.ok) {
                throw new Error(`Failed to fetch models: ${response.status}`);
            }

            const data = await response.json();
            console.log('Available models:', data);
            return data;
        } catch (error) {
            console.error('Error listing models:', error);
            throw error;
        }
    }

    async generateResponse(userMessage, chatHistory) {
        try {
            console.log('Sending request to Gemini API...');

            // Create context from previous responses
            const context = chatHistory.length > 0
                ? `Previous responses: ${chatHistory.join('\n')}\n\n`
                : '';

            const requestBody = {
                contents: [{
                    parts: [{
                        text: `${context}${this.basePrompt}\n\nCurrent user message: ${userMessage}`
                    }]
                }],
                safetySettings: [{
                    category: 'HARM_CATEGORY_HARASSMENT',
                    threshold: 'BLOCK_MEDIUM_AND_ABOVE'
                }, {
                    category: 'HARM_CATEGORY_HATE_SPEECH',
                    threshold: 'BLOCK_MEDIUM_AND_ABOVE'
                }, {
                    category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
                    threshold: 'BLOCK_MEDIUM_AND_ABOVE'
                }, {
                    category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
                    threshold: 'BLOCK_MEDIUM_AND_ABOVE'
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 500,
                    stopSequences: []
                }
            };

            const generateUrl = `${this.apiUrl}/gemini-2.0-flash:generateContent?key=${this.apiKey.trim()}`;
            console.log('Request URL:', generateUrl);
            console.log('Request headers:', {
                'Content-Type': 'application/json'
            });

            const response = await fetch(generateUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            console.log('Response status:', response.status);
            console.log('Response headers:', Object.fromEntries(response.headers.entries()));

            if (!response.ok) {
                let errorMessage = `API Error: ${response.status}`;
                try {
                    const errorData = await response.json();
                    console.error('API Error Details:', errorData);

                    if (errorData.error) {
                        errorMessage += ` - ${errorData.error.message || 'Unknown error'}`;
                        if (errorData.error.status) {
                            errorMessage += ` (${errorData.error.status})`;
                        }

                        if (errorData.error.status === 'PERMISSION_DENIED') {
                            errorMessage += '\nPlease check if your API key is valid and properly registered with Google AI Studio.';
                        } else if (errorData.error.status === 'RESOURCE_EXHAUSTED') {
                            errorMessage += '\nYou have exceeded your API quota or rate limits. Please try again later or upgrade your API plan.';
                        }
                    }
                } catch (parseError) {
                    console.error('Error parsing error response:', parseError);
                    errorMessage += ' - Could not parse error details';
                }

                throw new Error(errorMessage);
            }

            let data;
            try {
                data = await response.json();
                console.log('API Response received:', JSON.stringify(data).substring(0, 200) + '...');
            } catch (parseError) {
                console.error('Error parsing successful response:', parseError);
                throw new Error('Failed to parse API response');
            }

            if (!data.candidates || !data.candidates.length) {
                console.error('No candidates in response:', data);
                throw new Error('No response generated by the API');
            }

            if (!data.candidates[0].content || !data.candidates[0].content.parts || !data.candidates[0].content.parts.length) {
                console.error('Invalid candidate structure:', data.candidates[0]);
                throw new Error('Invalid response structure from API');
            }

            if (!data.candidates[0].content.parts[0].text) {
                console.error('No text in response parts:', data.candidates[0].content.parts[0]);
                throw new Error('Empty response from API');
            }

            return data.candidates[0].content.parts[0].text;
        } catch (error) {
            console.error('Gemini API Error:', error);
            throw error;
        }
    }
}

export default GeminiAPI;
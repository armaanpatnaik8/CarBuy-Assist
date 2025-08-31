import GeminiAPI from './gemini.js';

document.addEventListener('DOMContentLoaded', async function () {
    console.log('DOM fully loaded and parsed');
    // Initialize DOM elements
    const chatContainer = document.getElementById('chat-container');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-btn');
    const typingIndicator = document.getElementById('typing-indicator');
    const newChatButton = document.getElementById('new-chat-btn');
    const chatList = document.getElementById('chat-list');
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.querySelector('.sidebar');

    // Verify DOM elements are found
    if (!chatContainer) console.error('Error: chat-container element not found');
    if (!userInput) console.error('Error: user-input element not found');
    if (!sendButton) console.error('Error: send-btn element not found');
    if (!typingIndicator) console.error('Error: typing-indicator element not found');
    if (!newChatButton) console.error('Error: new-chat-btn element not found');
    if (!chatList) console.error('Error: chat-list element not found');
    if (!menuToggle) console.error('Error: menu-toggle element not found');
    if (!sidebar) console.error('Error: sidebar element not found');

    console.log('DOM elements initialized:', {
        chatContainer: !!chatContainer,
        userInput: !!userInput,
        sendButton: !!sendButton,
        typingIndicator: !!typingIndicator,
        newChatButton: !!newChatButton,
        chatList: !!chatList,
        menuToggle: !!menuToggle,
        sidebar: !!sidebar
    });

    // Initialize Gemini API
    const apiKey = 'AIzaSyCoF4J979IkO_z3LTJNas1DyNzUsZGz8MY';
    console.log('Initializing Gemini API with key:', apiKey.substring(0, 5) + '...');
    const geminiAPI = new GeminiAPI(apiKey);

    // Check available models on startup
    try {
        const models = await geminiAPI.listAvailableModels();
        console.log('Available models:', models);
    } catch (error) {
        console.error('Error checking available models:', error);
    }

    // Mobile menu toggle
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }

    // Chat Management
    let currentChatId = null;
    let chats = JSON.parse(localStorage.getItem('chats') || '[]');

    // Initialize chat history
    let chatHistory = [];
    let userSelections = {};

    // Questions flow
    const questions = {
        start: {
            text: "Would you like to start looking for your perfect car?",
            options: [
                { value: "yes", text: "Yes, let's begin" }
            ]
        },
        car_type: {
            text: "What type of car are you looking for?",
            options: [
                { value: "hatchback", text: "Hatchback (Compact & Efficient)" },
                { value: "sedan", text: "Sedan (Comfortable & Spacious)" },
                { value: "suv", text: "SUV (Powerful & Versatile)" },
                { value: "muv", text: "MUV/MPV (Family & Utility)" }
            ]
        },
        budget: {
            text: "What's your budget range?",
            options: [
                { value: "5-10", text: "₹5-10 Lakhs (Entry Level)" },
                { value: "10-20", text: "₹10-20 Lakhs (Mid Range)" },
                { value: "20-40", text: "₹20-40 Lakhs (Premium)" },
                { value: "40+", text: "Above ₹40 Lakhs (Luxury)" }
            ]
        },
        primary_use: {
            text: "What will be the primary use of your car?",
            options: [
                { value: "daily_commute", text: "Daily Commute (City Driving)" },
                { value: "family_travel", text: "Family Travel (Long Distance)" },
                { value: "business", text: "Business Use (Professional)" },
                { value: "weekend", text: "Weekend & Adventure" }
            ]
        },
        transmission: {
            text: "What type of transmission do you prefer?",
            options: [
                { value: "manual", text: "Manual (Better Control & Mileage)" },
                { value: "automatic", text: "Automatic (Easier Driving)" }
            ]
        },
        fuel_type: {
            text: "Which fuel type do you prefer?",
            options: [
                { value: "petrol", text: "Petrol (Better Performance)" },
                { value: "diesel", text: "Diesel (Better Mileage)" },
                { value: "hybrid", text: "Hybrid (Best of Both)" },
                { value: "electric", text: "Electric (Zero Emissions)" }
            ]
        },
        seating: {
            text: "How many seats do you need?",
            options: [
                { value: "5", text: "5 Seats (Standard)" },
                { value: "7", text: "7 Seats (Family)" },
                { value: "8", text: "8 Seats (Large Family)" },
                { value: "4", text: "4 Seats (Sporty)" }
            ]
        },
        driving_conditions: {
            text: "What are your typical driving conditions?",
            options: [
                { value: "city", text: "Mostly City Roads" },
                { value: "highway", text: "Mostly Highways" },
                { value: "mixed", text: "Mix of City & Highway" },
                { value: "rough", text: "Rough Roads & Off-road" }
            ]
        },
        parking: {
            text: "What's your parking situation?",
            options: [
                { value: "compact", text: "Need Compact Size (Tight Parking)" },
                { value: "normal", text: "Normal Parking Space" },
                { value: "spacious", text: "Spacious Parking Available" },
                { value: "street", text: "Street Parking" }
            ]
        },
        maintenance: {
            text: "What's your preferred maintenance approach?",
            options: [
                { value: "low_cost", text: "Low Maintenance Cost" },
                { value: "service_network", text: "Wide Service Network" },
                { value: "premium", text: "Premium Service Experience" },
                { value: "self_service", text: "Easy Self-Maintenance" }
            ]
        },
        resale: {
            text: "How important is resale value to you?",
            options: [
                { value: "very_important", text: "Very Important (High Resale)" },
                { value: "moderate", text: "Moderately Important" },
                { value: "not_important", text: "Not Important" },
                { value: "long_term", text: "Long-term Ownership" }
            ]
        },
        brand_preference: {
            text: "Do you have any brand preferences?",
            options: [
                { value: "indian", text: "Indian Brands (Tata, Mahindra)" },
                { value: "japanese", text: "Japanese Brands (Toyota, Honda)" },
                { value: "korean", text: "Korean Brands (Hyundai, Kia)" },
                { value: "european", text: "European Brands (VW, BMW)" },
                { value: "any", text: "Open to Any Brand" }
            ]
        },
        features: {
            text: "Which additional features are important to you?",
            options: [
                { value: "tech", text: "Advanced Tech (Infotainment & Connectivity)" },
                { value: "safety", text: "Safety Package (ADAS & Airbags)" },
                { value: "comfort", text: "Comfort Features (Climate Control & Seats)" },
                { value: "utility", text: "Utility Features (Storage & Space)" }
            ]
        },
        additional_requirements: {
            text: "Do you have any other specific requirements or preferences?",
            options: [
                { value: "yes", text: "Yes, I have more requirements" },
                { value: "no", text: "No, proceed with recommendations" }
            ]
        }
    };

    function createOptionsHTML(questionData) {
        return `
            <div class="options-container">
                ${questionData.options.map((option, index) => `
                    <div class="option-box" data-value="${option.value}" role="button" tabindex="0">
                        <div class="option-number">${index + 1}</div>
                        <div class="option-text">${option.text}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    function setupOptionListeners() {
        console.log('Setting up option listeners');
        document.querySelectorAll('.option-box').forEach(box => {
            box.addEventListener('click', function () {
                console.log('Option clicked:', this.dataset.value);

                // Add click animation
                this.classList.add('clicked');
                setTimeout(() => this.classList.remove('clicked'), 200);

                // Remove any existing 'selected' class from all options
                document.querySelectorAll('.option-box').forEach(b => b.classList.remove('selected'));

                // Add 'selected' class to clicked option
                this.classList.add('selected');

                const value = this.dataset.value;
                const questionType = Object.keys(questions).find(key =>
                    questions[key].options.some(opt => opt.value === value)
                );

                if (questionType) {
                    console.log('Question type:', questionType);
                    userSelections[questionType] = value;

                    if (questionType === 'additional_requirements') {
                        if (value === 'yes') {
                            // Show text input for additional requirements without adding user message
                            setTimeout(() => {
                                addMessage("Please specify any additional requirements or preferences you have. You can mention:", 'bot');
                                addMessage("• Specific color preferences\n• Must-have features or technologies\n• Interior preferences\n• Ground clearance requirements\n• Boot space needs\n• Any other criteria important to you", 'bot');
                                // Enable text input for additional requirements
                                userInput.disabled = false;
                                userInput.placeholder = "Type your additional requirements here and press Enter...";
                                userInput.focus();
                            }, 500);
                        } else {
                            // If no additional requirements, add the user's selection and proceed
                            addMessage("No, proceed with recommendations", 'user');
                            addMessage("Great! I'll now find the best cars matching your requirements.", 'bot');
                            setTimeout(() => {
                                generateCarRecommendations(userSelections);
                            }, 1000);
                        }
                    } else {
                        // For all other questions, add user's selection as a message
                        const selectedOption = questions[questionType].options.find(opt => opt.value === value);
                        addMessage(selectedOption.text, 'user');

                        // Show next question after a short delay
                        setTimeout(() => {
                            showNextQuestion(questionType);
                        }, 500);
                    }
                }
            });
        });
    }

    function showNextQuestion(currentQuestion) {
        console.log('Showing next question after:', currentQuestion);
        const nextQuestions = {
            start: 'car_type',
            car_type: 'budget',
            budget: 'primary_use',
            primary_use: 'transmission',
            transmission: 'fuel_type',
            fuel_type: 'seating',
            seating: 'driving_conditions',
            driving_conditions: 'parking',
            parking: 'maintenance',
            maintenance: 'resale',
            resale: 'brand_preference',
            brand_preference: 'features',
            features: null
        };

        const next = nextQuestions[currentQuestion];
        if (next && questions[next]) {
            setTimeout(() => {
                addMessage(questions[next].text + createOptionsHTML(questions[next]), 'bot');
            }, 1000);
        } else {
            // All questions answered, show summary and ask for additional requirements
            setTimeout(() => {
                const finalMessage = `Perfect! Based on your preferences, I'll find the best options for you:
• Type: ${userSelections.car_type}
• Budget: ${userSelections.budget} Lakhs
• Primary Use: ${userSelections.primary_use}
• Transmission: ${userSelections.transmission}
• Fuel Type: ${userSelections.fuel_type}
• Seating: ${userSelections.seating} Seats
• Driving Conditions: ${userSelections.driving_conditions}
• Parking: ${userSelections.parking}
• Maintenance: ${userSelections.maintenance}
• Resale Value: ${userSelections.resale}
• Brand Preference: ${userSelections.brand_preference}
• Features: ${userSelections.features}

Do you have any other specific requirements or preferences? For example:
• Specific color preferences
• Must-have features or technologies
• Interior preferences
• Ground clearance requirements
• Boot space needs
• Any other criteria important to you

If you have additional requirements, please type them below. If not, just type 'no' and I'll proceed with the recommendations.`;

                addMessage(finalMessage, 'bot');
                // Enable text input for response
                userInput.disabled = false;
                userInput.placeholder = "Type your additional requirements or 'no' to proceed...";
                userInput.focus();
            }, 1000);
        }
    }

    // Function to get a car image URL based on the car name
    async function getCarImageUrl(carName) {
        // Clean up the car name
        const cleanCarName = carName.trim().toLowerCase();

        // Direct image URLs from reliable sources
        const carImages = {
            'toyota fortuner': 'https://static.autox.com/uploads/2024/01/Toyota-Fortuner-Front-Quarter.jpg',
            'honda city': 'https://static.autox.com/uploads/2023/05/Honda-City-Front-Quarter.jpg',
            'maruti swift': 'https://static.autox.com/uploads/2024/02/Maruti-Suzuki-Swift-Front-Quarter.jpg',
            'hyundai creta': 'https://static.autox.com/uploads/2024/01/Hyundai-Creta-Front-Quarter.jpg',
            'tata nexon': 'https://static.autox.com/uploads/2023/09/Tata-Nexon-Front-Quarter.jpg',
            'hyundai verna': 'https://static.autox.com/uploads/2023/03/Hyundai-Verna-Front-Quarter.jpg',
            'skoda slavia': 'https://static.autox.com/uploads/2022/02/Skoda-Slavia-Front-Quarter.jpg',
            'volkswagen virtus': 'https://static.autox.com/uploads/2022/06/Volkswagen-Virtus-Front-Quarter.jpg',
            'maruti baleno': 'https://static.autox.com/uploads/2022/02/Maruti-Suzuki-Baleno-Front-Quarter.jpg',
            'tata harrier': 'https://static.autox.com/uploads/2023/10/Tata-Harrier-Front-Quarter.jpg',
            'mahindra thar': 'https://static.autox.com/uploads/2023/09/Mahindra-Thar-Front-Quarter.jpg',
            'kia seltos': 'https://static.autox.com/uploads/2023/07/Kia-Seltos-Front-Quarter.jpg'
        };

        // Find the matching car image by checking if any key is included in the car name
        const matchingCar = Object.keys(carImages).find(key =>
            cleanCarName.includes(key)
        );

        // If no match found, use a default car image
        if (!matchingCar) {
            return {
                url: 'https://static.autox.com/uploads/2024/02/default-car-image.jpg',
                isGoogleSearch: false
            };
        }

        // Return the matching car image URL
        return {
            url: carImages[matchingCar],
            isGoogleSearch: false
        };
    }

    let selectedCars = [];

    async function generateCarRecommendations(preferences) {
        // Convert budget range to actual numbers
        let budgetRange = {
            min: 0,
            max: 0
        };

        switch (preferences.budget) {
            case '5-10':
                budgetRange = { min: 5, max: 10 };
                break;
            case '10-20':
                budgetRange = { min: 10, max: 20 };
                break;
            case '20-40':
                budgetRange = { min: 20, max: 40 };
                break;
            case '40+':
                budgetRange = { min: 40, max: 200 };
                break;
        }

        const prompt = `IMPORTANT: ONLY output a valid JSON object as described below. Do NOT include any other text, greeting, or explanation.\n\nBased on these preferences:\n- Type: ${preferences.car_type}\n- Budget: ${preferences.budget} Lakhs (STRICTLY between ₹${budgetRange.min}-${budgetRange.max} Lakhs only)\n- Primary Use: ${preferences.primary_use}\n- Transmission: ${preferences.transmission}\n- Fuel Type: ${preferences.fuel_type}\n- Seating: ${preferences.seating} Seats\n- Driving Conditions: ${preferences.driving_conditions}\n- Parking: ${preferences.parking}\n- Maintenance: ${preferences.maintenance}\n- Resale Value: ${preferences.resale}\n- Brand Preference: ${preferences.brand_preference}\n- Features: ${preferences.features}\n${preferences.additional_requirements_text ? `- Additional Requirements: ${preferences.additional_requirements_text}` : ''}\n\nPlease recommend exactly 3 best-suited cars available in India that match these requirements. VERY IMPORTANT: All recommendations MUST be within the specified budget range of ₹${budgetRange.min}-${budgetRange.max} Lakhs. Do not recommend any cars outside this range.\n\nFormat your response as a valid JSON object with this exact structure:\n{\n  \"recommendations\": [\n    {\n      \"name\": \"Full car name with variant\",\n      \"price\": \"Exact price range in Lakhs (must be within ${budgetRange.min}-${budgetRange.max} Lakhs)\",\n      \"keyFeatures\": [\"feature1\", \"feature2\", \"feature3\", \"feature4\"],\n      \"matchingPoints\": [\"point1\", \"point2\", \"point3\"],\n      \"pros\": [\"pro1\", \"pro2\", \"pro3\"],\n      \"cons\": [\"con1\", \"con2\"]\n    }\n  ]\n}`;

        try {
            addMessage("Analyzing your preferences and finding the best car matches...", 'bot');

            const response = await geminiAPI.generateResponse(prompt, chatHistory);
            console.log('Recommendations response:', response);

            let recommendations;
            try {
                // Remove code fence markers if present
                const cleanResponse = response.replace(/```json\n|\n```/g, '');

                // Find JSON object in response using regex
                const jsonMatch = cleanResponse.match(/\{[\s\S]*\}/);
                if (!jsonMatch) {
                    throw new Error('No JSON object found in response');
                }

                // Parse the JSON
                const jsonStr = jsonMatch[0];
                recommendations = JSON.parse(jsonStr);

                // Validate recommendations structure
                if (!recommendations.recommendations || !Array.isArray(recommendations.recommendations)) {
                    throw new Error('Invalid recommendations structure');
                }

                // Store the car names globally
                selectedCars = recommendations.recommendations.map(car => car.name);

                // Create HTML for recommendations
                const recommendationsHTML = `
                    <div class="recommendations-container">
                        <h3>Top Recommended Cars Based on Your Requirements:</h3>
                        <div class="car-cards">
                            ${await Promise.all(recommendations.recommendations.map(async (car, index) => {
                    return `
                                    <div class="car-card">
                                        <div class="car-details">
                                            <h4>${car.name}</h4>
                                            <div class="price">${car.price}</div>
                                            
                                            <div class="features-section">
                                                <h5>Key Features</h5>
                                                <ul>
                                                    ${car.keyFeatures.map(feature => `<li>${feature}</li>`).join('')}
                                                </ul>
                                            </div>

                                            <div class="match-section">
                                                <h5>Why This Car Matches Your Needs</h5>
                                                <ul>
                                                    ${car.matchingPoints.map(point => `<li>${point}</li>`).join('')}
                                                </ul>
                                            </div>

                                            <div class="pros-cons">
                                                <div class="pros">
                                                    <h5>Advantages</h5>
                                                    <ul>
                                                        ${car.pros.map(pro => `<li>${pro}</li>`).join('')}
                                                    </ul>
                                                </div>
                                                <div class="cons">
                                                    <h5>Considerations</h5>
                                                    <ul>
                                                        ${car.cons.map(con => `<li>${con}</li>`).join('')}
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                `;
                })).then(results => results.join(''))}
                        </div>
                    </div>
                `;

                // Add recommendations to chat
                addMessage(recommendationsHTML, 'bot');

                // Add comparison option message
                setTimeout(() => {
                    const comparisonOptionsHTML = `
                        <div class="options-container">
                            <div class="option-box" data-value="compare" role="button" tabindex="0">
                                <div class="option-number">1</div>
                                <div class="option-text">Yes, show me a detailed comparison</div>
                            </div>
                            <div class="option-box" data-value="no_compare" role="button" tabindex="0">
                                <div class="option-number">2</div>
                                <div class="option-text">No, these details are sufficient</div>
                            </div>
                        </div>
                    `;
                    addMessage("Would you like to see a detailed comparison of these recommended cars?", 'bot');
                    addMessage(comparisonOptionsHTML, 'bot');

                    // Setup listeners for comparison options
                    document.querySelectorAll('.option-box').forEach(box => {
                        box.addEventListener('click', async function () {
                            const value = this.dataset.value;
                            if (value === 'compare') {
                                // Add user's selection as a message in current chat
                                addMessage("Yes, show me a detailed comparison", 'user');
                                addMessage("I'll open a new chat for the detailed comparison. You can always come back to this chat to see the original recommendations.", 'bot');

                                // Store current recommendations for the comparison
                                const currentRecommendations = recommendations;

                                // Create new chat for comparison
                                const chatId = Date.now().toString();
                                const comparisonChat = {
                                    id: chatId,
                                    title: 'Detailed Car Comparison',
                                    messages: []
                                };

                                // Add to chats array
                                chats.push(comparisonChat);
                                saveChats();

                                // Switch to new chat
                                currentChatId = chatId;
                                clearChatContainer();

                                // Start detailed comparison in new chat
                                const carNames = currentRecommendations.recommendations.map(car => car.name).join(', ');
                                const comparisonIntro = `Let's do a detailed comparison of ${carNames}. Select any aspect you'd like to explore:`;

                                // Add introduction message
                                addMessage(comparisonIntro, 'bot');

                                // Create comparison options with visual buttons
                                showNextOptions();

                                // Update chat list to show both chats
                                updateChatList();

                                // Track compared aspects
                                const comparedAspects = new Set();

                                // Global event delegation for comparison options
                                document.querySelector('.chat-container').addEventListener('click', async function (e) {
                                    const option = e.target.closest('.comparison-option');
                                    if (!option || option.getAttribute('data-compared') === 'true') return;

                                    handleComparisonSelection(option);
                                });
                            } else {
                                addMessage("No, these details are sufficient", 'user');
                                addMessage("No problem! Let me know if you have any other questions about these cars.", 'bot');
                                userInput.disabled = false;
                                userInput.placeholder = "Type your question...";
                                userInput.focus();
                            }
                        });
                    });
                }, 1000);

            } catch (error) {
                console.error('Error parsing recommendations:', error);
                // Fallback: Try to extract car info from plain text and render as cards
                addMessage("I'll present the recommendations in a simpler format:", 'bot');

                // Log the raw response for debugging
                console.log('Gemini API raw response:', response);

                // Try to extract car blocks (very basic: look for lines with car names, price, and features)
                const carBlocks = response.split(/\n\s*\n/).filter(block => block.match(/\bcar|model|name|price|feature|pros|cons/i));
                let fallbackCards = '';
                carBlocks.forEach(block => {
                    // Try to extract name, price, features, pros, cons
                    const nameMatch = block.match(/name\s*[:\-]?\s*(.*)/i) || block.match(/model\s*[:\-]?\s*(.*)/i);
                    const priceMatch = block.match(/price\s*[:\-]?\s*([\d.,\-\sA-Za-z]+)/i);
                    const featuresMatch = block.match(/features?\s*[:\-]?\s*([\s\S]*?)(pros|cons|$)/i);
                    const prosMatch = block.match(/pros?\s*[:\-]?\s*([\s\S]*?)(cons|$)/i);
                    const consMatch = block.match(/cons?\s*[:\-]?\s*([\s\S]*)/i);
                    fallbackCards += `<div class='car-card'><div class='car-details'>`;
                    if (nameMatch) fallbackCards += `<h4>${nameMatch[1].trim()}</h4>`;
                    if (priceMatch) fallbackCards += `<div class='price'>${priceMatch[1].trim()}</div>`;
                    if (featuresMatch) fallbackCards += `<div class='features-section'><h5>Key Features</h5><ul>${featuresMatch[1].split(/\n|,|•|-/).filter(f => f.trim().length > 2).map(f => `<li>${f.trim()}</li>`).join('')}</ul></div>`;
                    if (prosMatch) fallbackCards += `<div class='pros'><h5>Advantages</h5><ul>${prosMatch[1].split(/\n|,|•|-/).filter(f => f.trim().length > 2).map(f => `<li>${f.trim()}</li>`).join('')}</ul></div>`;
                    if (consMatch) fallbackCards += `<div class='cons'><h5>Considerations</h5><ul>${consMatch[1].split(/\n|,|•|-/).filter(f => f.trim().length > 2).map(f => `<li>${f.trim()}</li>`).join('')}</ul></div>`;
                    fallbackCards += `</div></div>`;
                });
                if (fallbackCards) {
                    addMessage(`<div class='car-cards'>${fallbackCards}</div>`, 'bot');
                } else {
                    // Always show the raw response if nothing else
                    addMessage(`<pre style='white-space:pre-wrap;'>${response}</pre>`, 'bot');
                }

                setTimeout(() => {
                    addMessage("Would you like me to try generating recommendations again, or would you like to know more about any of these cars?", 'bot');
                    userInput.disabled = false;
                    userInput.placeholder = "Ask your question or type 'try again'...";
                    userInput.focus();
                }, 1000);
            }

        } catch (error) {
            console.error('Error generating recommendations:', error);
            addMessage('I apologize for the error. Let me try again with a simpler format.', 'bot');
            try {
                const simpleResponse = await geminiAPI.generateResponse(
                    `Based on the user's preferences, please recommend 3 best-suited cars available in India. For each car, simply list the name, price range, and 3-4 key features that match their requirements.`,
                    chatHistory
                );
                addMessage(simpleResponse, 'bot');

                setTimeout(() => {
                    addMessage("Would you like me to try generating more detailed recommendations?", 'bot');
                    userInput.disabled = false;
                    userInput.placeholder = "Type 'yes' for detailed recommendations or ask about specific cars...";
                    userInput.focus();
                }, 1000);
            } catch (retryError) {
                addMessage('I apologize, but I encountered an error generating recommendations. Please try again or let me know if you would like to modify your requirements.', 'bot');
                userInput.disabled = false;
                userInput.placeholder = "Type your message...";
                userInput.focus();
            }
        }
    }

    // Function to create a new chat
    function createNewChat() {
        console.log('Creating new chat...');
        const chatId = Date.now().toString();
        const chat = {
            id: chatId,
            title: 'New Chat',
            messages: []
        };
        chats.push(chat);
        saveChats();
        currentChatId = chatId;
        updateChatList();
        clearChatContainer();
        userSelections = {}; // Reset selections

        // Show welcome message
        addMessage(`Namaste! I'm CARSS - your automotive consultant for the Indian car market. I can help you find the perfect car by understanding your needs, budget, and preferences. I have detailed knowledge of all cars available in India, their features, and current prices.

Let me guide you through a few simple questions to find your ideal vehicle.`, 'bot');

        // Show start question after a delay
        setTimeout(() => {
            addMessage(questions.start.text + createOptionsHTML(questions.start), 'bot');
        }, 2000);
    }

    // Function to save chats to localStorage
    function saveChats() {
        console.log('Saving chats to localStorage...');
        localStorage.setItem('chats', JSON.stringify(chats));
    }

    // Function to update chat list in sidebar
    function updateChatList() {
        console.log('Updating chat list...');
        chatList.innerHTML = '';
        chats.forEach(chat => {
            const chatItem = document.createElement('div');
            chatItem.className = `chat-item ${chat.id === currentChatId ? 'active' : ''}`;
            chatItem.innerHTML = `
                <div class="chat-item-content">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M21 11.5C21 16.1944 17.1944 20 12.5 20C7.80558 20 4 16.1944 4 11.5C4 6.80558 7.80558 3 12.5 3C17.1944 3 21 6.80558 21 11.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M12 8V12L14 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    ${chat.title}
                </div>
                <button class="delete-chat-btn" title="Delete chat">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 6H5H21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            `;

            // Add click event for chat selection
            const chatContent = chatItem.querySelector('.chat-item-content');
            chatContent.addEventListener('click', () => {
                loadChat(chat.id);
                // Close sidebar on mobile after selecting a chat
                if (window.innerWidth <= 768 && sidebar) {
                    sidebar.classList.remove('active');
                }
            });

            // Add click event for delete button
            const deleteBtn = chatItem.querySelector('.delete-chat-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent chat selection when clicking delete
                deleteChat(chat.id);
            });

            chatList.appendChild(chatItem);
        });
    }

    // Function to load a specific chat
    function loadChat(chatId) {
        console.log('Loading chat:', chatId);
        const chat = chats.find(c => c.id === chatId);
        if (chat) {
            currentChatId = chatId;
            clearChatContainer();
            chat.messages.forEach(msg => addMessage(msg.text, msg.sender));
            updateChatList();
        }
    }

    // Function to clear chat container
    function clearChatContainer() {
        console.log('Clearing chat container...');
        chatContainer.innerHTML = '';
        typingIndicator.style.display = 'none';
    }

    // Function to add a message to the chat container
    function addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;

        // Check if the message contains HTML content
        if (sender === 'bot' && (text.includes('<div') || text.includes('<p') || text.includes('<span'))) {
            messageDiv.innerHTML = text;
            // If the message contains options, setup the listeners
            if (text.includes('<div class="options-container">')) {
                setTimeout(() => setupOptionListeners(), 0);
            }
        } else {
            messageDiv.textContent = text;
        }

        chatContainer.appendChild(messageDiv);

        // Save message to current chat
        if (currentChatId) {
            const chat = chats.find(c => c.id === currentChatId);
            if (chat) {
                chat.messages.push({ text, sender });
                // Update chat title if it's the first user message
                if (sender === 'user' && chat.messages.filter(m => m.sender === 'user').length === 1) {
                    chat.title = text.substring(0, 30) + (text.length > 30 ? '...' : '');
                }
                saveChats();
                updateChatList();
            }
        }

        chatContainer.scrollTop = chatContainer.scrollHeight;
        return messageDiv;
    }

    // Function to delete a chat
    function deleteChat(chatId) {
        console.log('Deleting chat:', chatId);
        // Remove chat from array
        chats = chats.filter(chat => chat.id !== chatId);

        // If deleted chat was current chat, clear the chat area
        if (currentChatId === chatId) {
            currentChatId = null;
            chatContainer.innerHTML = '';
        }

        // Save to localStorage
        saveChats();

        // Update UI
        updateChatList();
    }

    // Handle user input
    async function handleUserInput() {
        const message = userInput.value.trim();
        if (!message) return;

        console.log('User input received:', message);

        // Clear input immediately
        userInput.value = '';

        // Add user's message to chat
        addMessage(message, 'user');

        // Check if this is a response to additional requirements
        if (userSelections.features && !userSelections.additional_requirements_text) {
            if (message.toLowerCase() === 'no') {
                // User has no additional requirements
                addMessage("Great! I'll now find the best cars matching your requirements.", 'bot');
                setTimeout(() => {
                    generateCarRecommendations(userSelections);
                }, 1000);
            } else {
                // Store the additional requirements
                userSelections.additional_requirements_text = message;
                addMessage("Thank you for providing your additional requirements. I'll now find the best cars matching all your criteria.", 'bot');
                setTimeout(() => {
                    generateCarRecommendations(userSelections);
                }, 1000);
            }
            // Disable input after processing
            userInput.disabled = true;
            userInput.placeholder = "Type your message...";
        } else {
            // Check if the message indicates wanting all options
            const allOptionsIndicators = ['all', 'all of it', 'all of them', 'everything', 'all options'];
            const isRequestingAllOptions = allOptionsIndicators.some(indicator =>
                message.toLowerCase().includes(indicator.toLowerCase())
            );

            if (isRequestingAllOptions) {
                // Find the current question being asked
                const lastBotMessage = Array.from(document.querySelectorAll('.bot-message')).pop();
                if (lastBotMessage) {
                    const questionText = lastBotMessage.textContent.trim();
                    const optionsContainer = lastBotMessage.querySelector('.options-container');

                    // Check if this is the features question
                    if (questionText.includes("Which additional features are important to you?") && optionsContainer) {
                        // Get all feature options
                        const optionBoxes = optionsContainer.querySelectorAll('.option-box');
                        const allFeatures = [];

                        // Collect all feature values
                        optionBoxes.forEach(box => {
                            const value = box.dataset.value;
                            allFeatures.push(value);
                            box.classList.add('selected');
                        });

                        // Store all features in userSelections
                        userSelections.features = allFeatures.join(',');

                        // Add confirmation message
                        addMessage("I've selected all features for you: Advanced Tech, Safety Package, Comfort Features, and Utility Features.", 'bot');

                        // Show next question
                        setTimeout(() => {
                            showNextQuestion('features');
                        }, 500);
                        return;
                    } else if (optionsContainer) {
                        // For other questions with options
                        const optionBoxes = optionsContainer.querySelectorAll('.option-box');

                        // Simulate clicking all options
                        optionBoxes.forEach(box => {
                            const value = box.dataset.value;
                            const questionType = Object.keys(questions).find(key =>
                                questions[key].options.some(opt => opt.value === value)
                            );

                            if (questionType) {
                                userSelections[questionType] = value;
                                box.classList.add('selected');
                            }
                        });

                        // Get the question type from the last selected option
                        const lastOption = optionBoxes[optionBoxes.length - 1];
                        const value = lastOption.dataset.value;
                        const questionType = Object.keys(questions).find(key =>
                            questions[key].options.some(opt => opt.value === value)
                        );

                        // Add a confirmation message
                        addMessage("I've selected all options for you.", 'bot');

                        // Show next question after a short delay
                        setTimeout(() => {
                            showNextQuestion(questionType);
                        }, 500);
                        return;
                    }
                }
            }

            // Normal chat flow for any other queries
            const typingIndicator = document.createElement('div');
            typingIndicator.className = 'message bot';
            typingIndicator.innerHTML = '<div class="typing-indicator">Bot is typing...</div>';
            chatContainer.appendChild(typingIndicator);
            chatContainer.scrollTop = chatContainer.scrollHeight;

            try {
                console.log('Sending message to Gemini API...');
                const response = await geminiAPI.generateResponse(message, chatHistory);
                console.log('Received response from Gemini API:', response);

                // Remove typing indicator
                typingIndicator.remove();

                // Add bot response to chat
                addMessage(response, 'bot');

                // Update chat history
                chatHistory.push(message, response);

                // Save chats
                saveChats();
                updateChatList();

            } catch (error) {
                console.error('Error getting response:', error);
                typingIndicator.remove();
                addMessage('Sorry, I encountered an error. Please try again. Error: ' + error.message, 'bot');
            }
        }
    }

    // Event Listeners
    if (newChatButton) {
        newChatButton.addEventListener('click', async function () {
            console.log('New chat button clicked');
            try {
                // Create new chat
                const chatId = Date.now().toString();
                const newChat = {
                    id: chatId,
                    title: 'New Chat',
                    messages: []
                };

                // Add to chats array
                chats.push(newChat);

                // Save to localStorage
                saveChats();

                // Update UI
                updateChatList();

                // Set as current chat
                currentChatId = chatId;

                // Clear chat area
                chatContainer.innerHTML = '';

                // Show welcome message
                addMessage(`Namaste! I'm CARSS - your automotive consultant for the Indian car market. I can help you find the perfect car by understanding your needs, budget, and preferences. I have detailed knowledge of all cars available in India, their features, and current prices.

Let me guide you through a few simple questions to find your ideal vehicle.`, 'bot');

                // Show start question after a delay
                setTimeout(() => {
                    addMessage(questions.start.text + createOptionsHTML(questions.start), 'bot');
                }, 2000);

                console.log('New chat created successfully:', chatId);
            } catch (error) {
                console.error('Error creating new chat:', error);
                alert('Failed to create new chat. Please try again.');
            }
        });
    }

    if (sendButton) {
        console.log('Adding click event listener to send button');
        sendButton.addEventListener('click', async function () {
            console.log('Send button clicked');
            if (userInput && userInput.value.trim()) {
                await handleUserInput();
            }
        });
    }

    if (userInput) {
        console.log('Adding keypress event listener to user input');
        userInput.addEventListener('keypress', async function (e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                console.log('Enter key pressed');
                e.preventDefault();
                if (userInput.value.trim()) {
                    await handleUserInput();
                }
            }
        });

        userInput.addEventListener('focus', () => {
            userInput.setAttribute('enterkeyhint', 'send');
        });
    }

    // Initialize chat list
    updateChatList();

    // Automatically create a new chat when the page loads
    createNewChat();

    // Helper function to parse comparison response
    function parseComparisonResponse(response, carNames) {
        const carDetails = {};
        carNames.forEach(carName => {
            carDetails[carName] = {
                individualAnalysis: [],
                strengths: [],
                considerations: []
            };
        });

        // Split response into sections
        const sections = response.split(/\d+\.\s+/);

        sections.forEach(section => {
            if (section.toLowerCase().includes('individual analysis')) {
                carNames.forEach(carName => {
                    const regex = new RegExp(`${carName}[:\\s]([\\s\\S]*?)(?=(${carNames.join('|')}|$))`, 'i');
                    const match = section.match(regex);
                    if (match) {
                        const points = match[1]
                            .split('\n')
                            .filter(point => point.trim())
                            .map(point => point.trim().replace(/^[•\-*]\s*/, ''))
                            .filter(point => point.length > 0);
                        carDetails[carName].individualAnalysis = points;
                    }
                });
            } else if (section.toLowerCase().includes('direct comparison')) {
                carNames.forEach(carName => {
                    const carSection = section.split(carName + ':')[1]?.split(new RegExp(carNames.join('|')))[0] || '';

                    // Extract strengths
                    const strengthsMatch = carSection.match(/Strengths?:([^C]*)/i);
                    if (strengthsMatch) {
                        const points = strengthsMatch[1]
                            .split('\n')
                            .filter(point => point.trim())
                            .map(point => point.trim().replace(/^[•\-*]\s*/, ''))
                            .filter(point => point.length > 0);
                        carDetails[carName].strengths = points;
                    }

                    // Extract considerations
                    const consMatch = carSection.match(/Considerations?:([^S]*)/i);
                    if (consMatch) {
                        const points = consMatch[1]
                            .split('\n')
                            .filter(point => point.trim())
                            .map(point => point.trim().replace(/^[•\-*]\s*/, ''))
                            .filter(point => point.length > 0);
                        carDetails[carName].considerations = points;
                    }
                });
            }
        });

        return carDetails;
    }

    // Helper function to populate car comparison cards
    function populateCarCards(carDetails) {
        const cards = document.querySelectorAll('.car-comparison-card');
        cards.forEach(card => {
            const carName = card.querySelector('h4').textContent;
            const details = carDetails[carName];

            if (details) {
                // Populate individual analysis
                const analysisContent = card.querySelector('.analysis-content');
                if (analysisContent && details.individualAnalysis.length > 0) {
                    analysisContent.innerHTML = details.individualAnalysis
                        .map(point => `<p>${point}</p>`)
                        .join('');
                }

                // Populate strengths
                const strengthsContent = card.querySelector('.strengths-content');
                if (strengthsContent && details.strengths.length > 0) {
                    strengthsContent.innerHTML = details.strengths
                        .map(point => `<p>${point}</p>`)
                        .join('');
                }

                // Populate considerations
                const considerationsContent = card.querySelector('.considerations-content');
                if (considerationsContent && details.considerations.length > 0) {
                    considerationsContent.innerHTML = details.considerations
                        .map(point => `<p>${point}</p>`)
                        .join('');
                }
            }
        });
    }

    function createComparisonOption(title, description, icon) {
        return `
            <div class="comparison-option">
                <div class="option-icon">${icon}</div>
                <div class="option-content">
                    <h3>${title}</h3>
                    <p>${description}</p>
                </div>
            </div>
        `;
    }

    function showNextOptions() {
        console.log('Showing comparison options');
        const optionsContainer = document.createElement('div');
        optionsContainer.className = 'comparison-options-container';

        const options = [
            {
                title: 'Design & Exterior',
                description: 'Styling, dimensions, colors, build quality',
                icon: '🚗'
            },
            {
                title: 'Interior & Space',
                description: 'Cabin space, seating, storage, quality',
                icon: '🪑'
            },
            {
                title: 'Features & Technology',
                description: 'Infotainment, connectivity, convenience',
                icon: '⚡'
            },
            {
                title: 'Performance & Driving',
                description: 'Engine, transmission, handling, efficiency',
                icon: '🏎️'
            },
            {
                title: 'Safety',
                description: 'Safety features, crash ratings, driver assistance',
                icon: '🛡️'
            },
            {
                title: 'Comfort & Convenience',
                description: 'Ride quality, NVH levels, ease of use',
                icon: '🛋️'
            }
        ];

        options.forEach(option => {
            const optionElement = document.createElement('div');
            optionElement.className = 'comparison-option';
            optionElement.innerHTML = `
                <div class="option-icon">${option.icon}</div>
                <div class="option-content">
                    <h3>${option.title}</h3>
                    <p>${option.description}</p>
                </div>
            `;
            optionsContainer.appendChild(optionElement);
        });

        // Add the options container to the chat
        const chatContainer = document.getElementById('chat-container');
        if (chatContainer) {
            chatContainer.appendChild(optionsContainer);
            chatContainer.scrollTop = chatContainer.scrollHeight;
        }
    }

    // Define processComparison function
    async function processComparison(aspectTitle) {
        try {
            // Check if we have selected cars
            if (!selectedCars || selectedCars.length === 0) {
                addMessage('Sorry, no cars are currently selected for comparison. Please start a new chat.', 'bot');
                return;
            }

            // Add loading state
            const loadingMessage = addMessage('Generating comparison...', 'bot');

            const comparisonPrompt = `Compare the following cars specifically focusing on their ${aspectTitle.toLowerCase()}: ${selectedCars.join(', ')}. For each car, provide:
1. Individual analysis of their ${aspectTitle.toLowerCase()}
2. Key strengths in this aspect
3. Important considerations or limitations
Format the response to clearly separate each car's details.`;

            let response;
            try {
                response = await geminiAPI.generateResponse(comparisonPrompt, chatHistory);
            } catch (apiError) {
                console.error('API Error:', apiError);
                loadingMessage.remove();
                addMessage('I apologize, but I encountered an error connecting to the API. Please try again in a moment.', 'bot');
                return;
            }

            // Remove loading message
            loadingMessage.remove();

            // Create comparison section with individual car cards
            const comparisonHTML = `
                <div class="comparison-container">
                    <h2>Comparing ${aspectTitle}</h2>
                    <div class="car-cards-grid">
                        ${selectedCars.map(carName => `
                            <div class="car-card comparison-card">
                                <div class="car-card-header">
                                    <h3>${carName}</h3>
                                </div>
                                <div class="car-card-content">
                                    <div class="info-section" data-section="individual-analysis">
                                        <h4>Individual Analysis</h4>
                                        <div class="section-content analysis-content"></div>
                                    </div>
                                    <div class="info-section" data-section="key-strengths">
                                        <h4>Key Strengths</h4>
                                        <div class="section-content strengths-content"></div>
                                    </div>
                                    <div class="info-section" data-section="considerations">
                                        <h4>Considerations</h4>
                                        <div class="section-content considerations-content"></div>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;

            // Add the comparison to chat
            addMessage(comparisonHTML, 'bot');

            // Parse and populate the cards with content
            const carDetails = parseComparisonResponse(response, selectedCars);

            // Populate each card with its content
            document.querySelectorAll('.car-card.comparison-card').forEach(card => {
                const carName = card.querySelector('h3').textContent;
                const details = carDetails[carName];

                if (details) {
                    // Populate individual analysis
                    const analysisContent = card.querySelector('.analysis-content');
                    if (analysisContent && details.individualAnalysis.length > 0) {
                        analysisContent.innerHTML = details.individualAnalysis
                            .map(point => `<p>${point}</p>`)
                            .join('');
                    }

                    // Populate strengths
                    const strengthsContent = card.querySelector('.strengths-content');
                    if (strengthsContent && details.strengths.length > 0) {
                        strengthsContent.innerHTML = details.strengths
                            .map(point => `<p>${point}</p>`)
                            .join('');
                    }

                    // Populate considerations
                    const considerationsContent = card.querySelector('.considerations-content');
                    if (considerationsContent && details.considerations.length > 0) {
                        considerationsContent.innerHTML = details.considerations
                            .map(point => `<p>${point}</p>`)
                            .join('');
                    }
                }
            });

            // Show next options after a delay
            setTimeout(() => {
                showNextOptions();
            }, 1000);
        } catch (error) {
            console.error('Error in processComparison:', error);
            addMessage('I apologize, but I encountered an error generating the comparison. Please try selecting another aspect.', 'bot');
        }
    }

    // Update handleComparisonSelection function
    function handleComparisonSelection(option) {
        if (!option) return;

        const titleElement = option.querySelector('.option-content h3');
        if (!titleElement) {
            console.error('Could not find title element in comparison option');
            return;
        }
        const aspectTitle = titleElement.textContent;

        // Mark this aspect as compared
        if (window.comparedAspects) {
            window.comparedAspects.add(aspectTitle);
        }
        option.setAttribute('data-compared', 'true');

        // Show user's selection
        addMessage(`I'd like to compare ${aspectTitle}`, 'user');

        // Add typing indicator
        const typingIndicator = document.createElement('div');
        typingIndicator.className = 'message bot-message typing';
        typingIndicator.innerHTML = '<div class="typing-indicator">Generating comparison...</div>';
        document.querySelector('.chat-container').appendChild(typingIndicator);

        // Process the comparison
        processComparison(aspectTitle).finally(() => {
            // Remove typing indicator
            typingIndicator.remove();
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        // Initialize comparedAspects in the global scope
        window.comparedAspects = new Set();

        // Global event delegation for comparison options
        const chatContainer = document.querySelector('.chat-container');
        if (chatContainer) {
            chatContainer.addEventListener('click', function (e) {
                const option = e.target.closest('.comparison-option');
                if (!option || option.getAttribute('data-compared') === 'true') return;
                handleComparisonSelection(option);
            });
        } else {
            console.error('Chat container not found');
        }
    });
});
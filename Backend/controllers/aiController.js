
const logger = require('../config/logger');

const askAI = async (req, res) => {
    try {
        const { message } = req.body;

        // Validate user message
        if (
            typeof message !== 'string' ||
            !message.trim() ||
            message.length > 2000
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a message (maximum 2000 characters).'
            });
        }

        // Check API key
        if (!process.env.OPENROUTER_API_KEY) {
            logger.error('OpenRouter API key is missing.');

            return res.status(500).json({
                success: false,
                message: 'AI service is not configured.'
            });
        }

        // Send request to OpenRouter
        const response = await fetch(
            'https://openrouter.ai/api/v1/chat/completions',
            {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    'Content-Type': 'application/json',
                    'X-OpenRouter-Title': 'LifeLoop'
                },
                body: JSON.stringify({
                    model: 'google/gemini-3.7-flash',
                    messages: [
                        {
                            role: 'system',
                            content: 'You are LifeLoop AI, a helpful assistant for reducing waste, tracking product expiry dates, managing tasks, and sharing community resources. Give clear, practical, concise answers.'
                        },
                        {
                            role: 'user',
                            content: message.trim()
                        }
                    ]
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            logger.error('OpenRouter API request failed', {
                status: response.status
            });

            return res.status(response.status).json({
                success: false,
                message: 'The AI service could not process your request.'
            });
        }

        const reply = data.choices?.[0]?.message?.content;

        if (!reply) {
            logger.warn('OpenRouter returned an empty AI response.');

            return res.status(502).json({
                success: false,
                message: 'The AI service returned an empty response.'
            });
        }

        logger.info('AI response generated successfully.');

        return res.status(200).json({
            success: true,
            reply
        });

    } catch (error) {
        logger.error('AI Controller Error:', {
            message: error.message,
            stack: error.stack
        });

        return res.status(500).json({
            success: false,
            message: 'Unable to connect to the AI service. Please try again.'
        });
    }
};

module.exports = { askAI };

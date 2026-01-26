/**
 * Gemini AI Service for Project Categorization
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
    constructor(apiKey) {
        if (!apiKey) {
            console.warn('⚠️  Gemini API key not provided. AI categorization will be disabled.');
            this.enabled = false;
            return;
        }

        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
        this.enabled = true;
    }

    async categorizeProject(title, description) {
        if (!this.enabled) {
            console.log('ℹ️  AI categorization disabled, using fallback categories');
            return this.getFallbackCategories(title, description);
        }

        try {
            const prompt = `Analyze this project request and suggest 3-5 relevant technology categories.

Project Title: ${title}
Project Description: ${description}

Return ONLY a JSON array of category strings, like: ["JavaScript", "React", "Node.js"]
Categories should be specific technologies, frameworks, or programming languages.`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Extract JSON array from response
            const jsonMatch = text.match(/\[.*\]/s);
            if (jsonMatch) {
                const categories = JSON.parse(jsonMatch[0]);
                console.log('✅ AI categorization successful:', categories);
                return categories;
            }

            console.warn('⚠️  Could not parse AI response, using fallback');
            return this.getFallbackCategories(title, description);

        } catch (error) {
            console.error('❌ Gemini API error:', error.message);
            return this.getFallbackCategories(title, description);
        }
    }

    getFallbackCategories(title, description) {
        const text = `${title} ${description}`.toLowerCase();
        const categories = [];

        // Simple keyword matching
        const techMap = {
            'javascript': 'JavaScript',
            'react': 'React',
            'node': 'Node.js',
            'python': 'Python',
            'java': 'Java',
            'web': 'Web Development',
            'mobile': 'Mobile Development',
            'api': 'API Development',
            'database': 'Database',
            'frontend': 'Frontend',
            'backend': 'Backend'
        };

        for (const [keyword, category] of Object.entries(techMap)) {
            if (text.includes(keyword) && !categories.includes(category)) {
                categories.push(category);
            }
        }

        return categories.length > 0 ? categories : ['General Programming'];
    }
}

module.exports = GeminiService;

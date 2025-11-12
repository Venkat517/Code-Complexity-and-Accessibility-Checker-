/**
 * Service for generating code recommendations using LLM
 */
class CodeRecommendationService {
  async generateRecommendations(code, language, analysis) {
    try {
      // Check if OpenAI API key is configured
      const apiKey = process.env.OPENAI_API_KEY;
      
      if (!apiKey) {
        // Return a fallback recommendation if no API key is provided
        return this.generateFallbackRecommendations(code, language, analysis);
      }

      // Use OpenAI API to generate recommendations
      const improvedCode = await this.callOpenAI(code, language, analysis, apiKey);
      
      return {
        recommendedCode: improvedCode,
        explanation: 'Code has been improved based on best practices and the analysis recommendations.',
        improvements: this.extractImprovements(code, improvedCode),
        generatedBy: 'OpenAI GPT',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error generating recommendations:', error);
      // Fallback to basic recommendations
      return this.generateFallbackRecommendations(code, language, analysis);
    }
  }

  async callOpenAI(originalCode, language, analysis, apiKey) {
    let OpenAI;
    try {
      OpenAI = require('openai');
    } catch (error) {
      throw new Error('OpenAI package not installed. Run: npm install openai');
    }
    const openai = new OpenAI({ apiKey });

    // Build the prompt
    const prompt = this.buildPrompt(originalCode, language, analysis);

    try {
      const response = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are an expert ${language} developer. Your task is to improve code based on complexity analysis and best practices. Return ONLY the improved code without any explanations or markdown formatting.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 2000
      });

      return response.choices[0].message.content.trim();
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw error;
    }
  }

  buildPrompt(code, language, analysis) {
    const recommendations = analysis.recommendations
      .map(rec => `- ${rec.type}: ${rec.message}`)
      .join('\n');

    return `Analyze and improve the following ${language} code based on these recommendations:

Code Analysis Results:
- Overall Score: ${analysis.scores.overall}/100
- Scalability: ${analysis.scores.scalability}/100
- Performance: ${analysis.scores.performance}/100
- Maintainability: ${analysis.scores.maintainability}/100
- Readability: ${analysis.scores.readability}/100

Issues Found:
${recommendations}

Metrics:
- Lines of Code: ${analysis.metrics.linesOfCode}
- Cyclomatic Complexity: ${analysis.metrics.cyclomaticComplexity || 'N/A'}
- Function Count: ${analysis.metrics.functionCount || 'N/A'}

Original Code:
\`\`\`${language}
${code}
\`\`\`

Please provide an improved version of this code that addresses the issues mentioned above. Focus on:
1. Reducing complexity
2. Improving performance
3. Enhancing readability
4. Following best practices for ${language}
5. Maintaining the same functionality

Return ONLY the improved code without any explanations, markdown code blocks, or additional text.`;
  }

  extractImprovements(originalCode, improvedCode) {
    const improvements = [];
    
    // Simple comparison (can be enhanced)
    if (improvedCode.length < originalCode.length * 0.9) {
      improvements.push('Code length reduced');
    }
    
    // Check for common improvements
    if (improvedCode.includes('const ') && !originalCode.includes('const ')) {
      improvements.push('Modern variable declarations added');
    }
    
    if (improvedCode.includes('=>') && !originalCode.includes('=>')) {
      improvements.push('Arrow functions used');
    }
    
    if (improvedCode.split('\n').length < originalCode.split('\n').length) {
      improvements.push('Code simplified');
    }

    return improvements.length > 0 ? improvements : ['Code structure improved', 'Best practices applied'];
  }

  generateFallbackRecommendations(code, language, analysis) {
    // Generate basic improvements without LLM
    let improvedCode = code;
    const improvements = [];

    // Apply basic improvements based on analysis
    const recommendations = analysis.recommendations || [];
    
    recommendations.forEach(rec => {
      if (rec.type === 'complexity' && rec.severity === 'high') {
        // Suggest breaking down complex functions
        improvements.push('Consider breaking down complex functions');
      }
      
      if (rec.type === 'size' && rec.severity === 'medium') {
        improvements.push('Consider splitting large functions');
      }
      
      if (rec.type === 'documentation') {
        improvements.push('Add comments for better documentation');
      }
    });

    return {
      recommendedCode: improvedCode,
      explanation: 'Note: For AI-powered code recommendations, please set OPENAI_API_KEY environment variable. Showing basic recommendations based on analysis.',
      improvements: improvements.length > 0 ? improvements : ['Review the recommendations above for improvement suggestions'],
      generatedBy: 'Analysis-based recommendations',
      timestamp: new Date().toISOString(),
      note: 'LLM recommendations require OPENAI_API_KEY to be set'
    };
  }
}

module.exports = new CodeRecommendationService();


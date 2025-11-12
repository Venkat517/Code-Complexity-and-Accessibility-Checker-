// Load environment variables
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const codeComplexityAnalyzer = require('./services/codeComplexityAnalyzer');
const htmlAccessibilityAnalyzer = require('./services/htmlAccessibilityAnalyzer');
const codeRecommendationService = require('./services/codeRecommendationService');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.post('/api/analyze/code', async (req, res) => {
  try {
    const { code, language } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: 'Code block is required' });
    }

    const analysis = await codeComplexityAnalyzer.analyze(code, language || 'javascript');
    res.json(analysis);
  } catch (error) {
    console.error('Error analyzing code:', error);
    res.status(500).json({ error: 'Failed to analyze code', message: error.message });
  }
});

app.post('/api/analyze/html', async (req, res) => {
  try {
    const { html } = req.body;
    
    if (!html) {
      return res.status(400).json({ error: 'HTML block is required' });
    }

    const analysis = await htmlAccessibilityAnalyzer.analyze(html);
    res.json(analysis);
  } catch (error) {
    console.error('Error analyzing HTML:', error);
    res.status(500).json({ error: 'Failed to analyze HTML', message: error.message });
  }
});

// Code recommendations endpoint
app.post('/api/recommend/code', async (req, res) => {
  try {
    const { code, language, analysis } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: 'Code block is required' });
    }

    if (!analysis) {
      return res.status(400).json({ error: 'Analysis results are required' });
    }

    const recommendations = await codeRecommendationService.generateRecommendations(
      code,
      language || 'javascript',
      analysis
    );
    res.json(recommendations);
  } catch (error) {
    console.error('Error generating recommendations:', error);
    res.status(500).json({ error: 'Failed to generate recommendations', message: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


# Code & Accessibility Analyzer

A full-stack application with Angular frontend and Node.js backend for analyzing code complexity and HTML accessibility.

## Features

### Code Complexity Analysis
- Analyzes code for scalability, performance, maintainability, and readability
- Provides detailed metrics including:
  - Cyclomatic complexity
  - Lines of code
  - Maintainability index
  - Function count and average length
  - Maximum nesting depth
- Generates actionable recommendations based on analysis

### AI-Powered Code Recommendations (NEW!)
- **LLM-Enhanced Code Improvement**: Uses OpenAI GPT models to generate improved code versions
- **Automatic Recommendations**: After analysis, the system automatically fetches AI-powered code suggestions
- **Key Improvements Highlighted**: Shows what improvements were made to the code
- **Copy to Clipboard**: Easy one-click copy of recommended code
- **Fallback Mode**: Works without API key, providing analysis-based recommendations

### HTML Accessibility Analysis
- Analyzes HTML for WCAG compliance (Level A, AA, AAA)
- Checks for common accessibility issues:
  - Missing alt text on images
  - Form inputs without labels
  - Heading hierarchy issues
  - Missing ARIA attributes
  - Language attributes
  - Table accessibility
- Provides detailed accessibility scores and recommendations

## Project Structure

```
AI/
├── backend/                 # Node.js backend
│   ├── server.js           # Express server
│   ├── services/           # Analysis services
│   │   ├── codeComplexityAnalyzer.js
│   │   ├── htmlAccessibilityAnalyzer.js
│   │   └── codeRecommendationService.js  # LLM-powered recommendations
│   ├── .env                # Environment variables (create from .env.example)
│   └── package.json
├── frontend/               # Angular frontend
│   ├── src/
│   │   └── app/
│   │       ├── components/
│   │       │   ├── code-analysis/
│   │       │   └── html-analysis/
│   │       └── services/
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js (v16 or higher)
- npm (v8 or higher)
- Angular CLI (will be installed automatically)

## Installation & Setup

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Configure OpenAI API for code recommendations:
   
   Create a `.env` file in the backend directory:
   ```bash
   OPENAI_API_KEY=your_openai_api_key_here
   OPENAI_MODEL=gpt-4o-mini
   PORT=3000
   ```
   
   **Note:** The code recommendation feature will work without an API key, but will only provide basic analysis-based recommendations. For AI-powered code improvements, you need to:
   - Get an API key from [OpenAI](https://platform.openai.com/api-keys)
   - Set the `OPENAI_API_KEY` environment variable
   - The system will automatically use GPT models to generate improved code

4. Start the backend server:
```bash
npm start
```

The backend server will run on `http://localhost:3000`

For development with auto-reload:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the Angular development server:
```bash
ng serve
```

The frontend application will be available at `http://localhost:4200`

## Usage

### Code Analysis

1. Click on the "Code Complexity Analysis" tab
2. Select the programming language from the dropdown
3. Paste your code in the text area
4. Click "Analyze Code"
5. View the detailed analysis including:
   - Overall score and individual category scores
   - Metrics breakdown
   - Recommendations for improvement
   - **AI-Powered Recommended Code** (automatically generated after analysis)
     - Improved code version based on analysis
     - List of key improvements made
     - Copy button for easy code extraction

### HTML Accessibility Analysis

1. Click on the "HTML Accessibility Analysis" tab
2. Paste your HTML code in the text area
3. Click "Analyze HTML"
4. View the accessibility score and detailed report including:
   - WCAG compliance levels (A, AA, AAA)
   - Summary of passed/failed checks
   - List of issues found
   - Recommendations for fixing accessibility problems

## API Endpoints

### Backend API

- `POST /api/analyze/code` - Analyze code complexity
  - Body: `{ "code": "string", "language": "string" }`
  - Returns: Code analysis results with scores and metrics

- `POST /api/analyze/html` - Analyze HTML accessibility
  - Body: `{ "html": "string" }`
  - Returns: HTML accessibility analysis results

- `POST /api/recommend/code` - Get AI-powered code recommendations
  - Body: `{ "code": "string", "language": "string", "analysis": CodeAnalysisResult }`
  - Returns: Recommended code with improvements and explanations
  - **Note**: Requires `OPENAI_API_KEY` environment variable for full functionality

- `GET /api/health` - Health check endpoint

## Supported Languages

The code analyzer currently supports:
- JavaScript (full AST analysis)
- TypeScript (full AST analysis)
- Other languages (heuristic-based analysis)

## Technologies Used

### Backend
- Node.js
- Express.js
- Esprima (JavaScript parser)
- JSDOM (HTML parsing)
- OpenAI API (for code recommendations)

### Frontend
- Angular 18+
- TypeScript
- CSS3

## Development

### Backend Development
- The backend uses Express.js for the API server
- Analysis services are located in `backend/services/`
- Use `nodemon` for development with auto-reload

### Frontend Development
- The frontend uses Angular standalone components
- Components are located in `frontend/src/app/components/`
- Services are located in `frontend/src/app/services/`
- The app uses Angular's HttpClient for API calls

## License

ISC

## Contributing

Feel free to submit issues and enhancement requests!


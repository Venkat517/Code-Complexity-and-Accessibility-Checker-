# Quick Start Guide

## Step 1: Install Backend Dependencies

```bash
cd backend
npm install
```

## Step 2: (Optional) Configure OpenAI API Key

For AI-powered code recommendations, create a `.env` file in the `backend` directory:

```bash
# Create .env file
cd backend
cat > .env << 'EOF'
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4o-mini
PORT=3000
EOF
```

**Get your API key from:** [OpenAI Platform](https://platform.openai.com/api-keys)

> **Note:** The app works without an API key, but will only provide basic recommendations. For AI-powered code improvements, add your OpenAI API key.

## Step 3: Start Backend Server

```bash
npm start
```

The backend will run on `http://localhost:3000`

## Step 4: Install Frontend Dependencies (in a new terminal)

```bash
cd frontend
npm install
```

## Step 5: Start Frontend Development Server

```bash
ng serve
# or
npm start
```

The frontend will be available at `http://localhost:4200`

## Step 6: Use the Application

1. Open your browser and navigate to `http://localhost:4200`
2. Choose between:
   - **Code Complexity Analysis**: Paste your code and get complexity scores
   - **HTML Accessibility Analysis**: Paste your HTML and get accessibility scores

## Troubleshooting

### Backend won't start
- Make sure port 3000 is not already in use
- Check that all dependencies are installed: `npm install` in the backend directory

### Frontend won't start
- Make sure port 4200 is not already in use
- Check that all dependencies are installed: `npm install` in the frontend directory
- Make sure Angular CLI is installed globally or use `npx ng serve`

### API Connection Issues
- Make sure the backend is running on port 3000
- Check browser console for CORS errors (shouldn't happen as CORS is enabled)
- Verify the API URL in `frontend/src/app/services/analysis.service.ts`

## Development Mode

For backend auto-reload during development:
```bash
cd backend
npm run dev
```

For frontend (auto-reload is enabled by default):
```bash
cd frontend
ng serve
```


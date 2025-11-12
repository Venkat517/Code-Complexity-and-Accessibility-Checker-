# 🔑 How to Add Your OpenAI API Key

## Quick Setup Guide

### Step 1: Get Your API Key
1. Visit [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Click **"Create new secret key"**
4. **Copy the key** (starts with `sk-`)

### Step 2: Create .env File

In the `backend` folder, create a file named `.env` and add:

```env
OPENAI_API_KEY=sk-your-actual-api-key-here
OPENAI_MODEL=gpt-4o-mini
PORT=3000
```

### Step 3: Replace the Placeholder

Replace `sk-your-actual-api-key-here` with your actual API key from Step 1.

**Example:**
```env
OPENAI_API_KEY=sk-proj-abc123xyz789...
OPENAI_MODEL=gpt-4o-mini
PORT=3000
```

### Step 4: Restart the Server

After creating the `.env` file, restart your backend server:

```bash
cd backend
npm start
```

## File Location

The `.env` file should be in:
```
backend/
  ├── .env          ← Create this file here
  ├── server.js
  ├── package.json
  └── services/
```

## Verify It's Working

1. Analyze some code in the frontend
2. Look at the "Recommended Code" section
3. If you see **"OpenAI GPT"** in the badge, it's working! ✅
4. If you see **"Analysis-based recommendations"**, check your API key

## Important Notes

- ✅ The `.env` file is already in `.gitignore` (won't be committed to git)
- ✅ Never share your API key publicly
- ✅ The app works without an API key (but with limited features)
- ✅ Make sure there are **no spaces** around the `=` sign in `.env`

## Troubleshooting

**Problem:** API key not working
- Check for extra spaces in `.env` file
- Make sure the key starts with `sk-`
- Restart the server after creating `.env`

**Problem:** Still seeing fallback recommendations
- Check server console for error messages
- Verify the API key is correct
- Make sure `.env` is in the `backend` folder (not `backend/services`)

## Need Help?

Check the backend server console logs for detailed error messages when you analyze code.




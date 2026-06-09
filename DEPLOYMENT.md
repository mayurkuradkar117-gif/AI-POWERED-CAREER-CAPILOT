# AI-Powered Career Copilot - Deployment Guide 🚀

## Local Production Testing ✅
Your app is now running in production mode locally at: **http://localhost:5000**

## Deployment Options

### Option 1: Vercel (Frontend) + Render (Backend)
This is a great free/cheap option for full deployment!

#### Step 1: Deploy Backend on Render
1. Push your code to GitHub
2. Go to [Render.com](https://render.com) and sign up with GitHub
3. Create a **New Web Service**
4. Connect your GitHub repo
5. Configure settings:
   - **Root directory**: `backend`
   - **Runtime**: Node
   - **Build command**: `npm install`
   - **Start command**: `npm start`
6. Add environment variables:
   - `PORT` (Render will set this automatically)
   - `JWT_SECRET`: Generate a strong secret key!
   - (Optional) `GEMINI_API_KEY`: Your Google Gemini API key
7. Deploy!

#### Step 2: Deploy Frontend on Vercel
1. Go to [Vercel.com](https://vercel.com) and sign up
2. Import your GitHub repo
3. Configure settings:
   - **Root directory**: `frontend`
   - **Framework Preset**: Vite
4. Add environment variable:
   - `VITE_API_URL`: Your Render backend URL (e.g., `https://your-app.onrender.com/api`)
5. Deploy!


### Option 2: Heroku
1. Install [Heroku CLI](https://devcenter.heroku.com/articles/heroku-cli)
2. Login: `heroku login`
3. Create app: `heroku create your-app-name`
4. Set environment variables:
   ```bash
   heroku config:set JWT_SECRET=your-strong-secret-key
   # Optional: heroku config:set GEMINI_API_KEY=your-gemini-key
   ```
5. Deploy:
   ```bash
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```


## Environment Variables
Make sure to set these in production:
- `PORT`: Server port (auto-set by most platforms)
- `JWT_SECRET`: Strong secret key for JWT tokens
- (Optional) `GEMINI_API_KEY`: Google Gemini API key for real AI
- (Optional) `MONGODB_URI`: MongoDB connection string (if you want real database instead of mock)


## Important Notes
- The app includes **mock AI** and **mock DB** - no external services required to work!
- For real database, set `MONGODB_URI` with your MongoDB Atlas or local MongoDB URL
- For real AI responses, set `GEMINI_API_KEY`

# 🍳 RecipeAI — Recipe Extractor & Meal Planner

A full-stack AI-powered application that extracts structured recipe data from any recipe blog URL using web scraping + LLM, stores it in PostgreSQL, and displays it in a clean UI.

## 🏗 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI (Python 3.11) |
| Database | PostgreSQL 16 |
| LLM | Google Gemini 1.5 Flash via LangChain |
| Scraping | BeautifulSoup4 + lxml |
| Frontend | React 18 + CSS Modules |
| Container | Docker + Docker Compose |

## 📁 Project Structure

```
recipe-extractor/
├── backend/
│   ├── app/
│   │   ├── api/routes.py
│   │   ├── db/database.py
│   │   ├── models/recipe.py
│   │   ├── models/schemas.py
│   │   ├── services/scraper.py
│   │   ├── services/llm_service.py
│   │   ├── services/crud.py
│   │   └── config.py
│   ├── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/ExtractTab.jsx
│   │   ├── pages/HistoryTab.jsx
│   │   ├── components/RecipeCard.jsx
│   │   ├── components/RecipeModal.jsx
│   │   ├── components/MealPlanModal.jsx
│   │   ├── utils/api.js
│   │   ├── App.jsx
│   │   ├── App.module.css
│   │   └── index.css
│   ├── public/index.html
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── prompts/README.md
├── sample_data/grilled_cheese_output.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## ⚙️ Setup

### Prerequisites
- Python 3.11+, Node.js 20+, PostgreSQL 16 (or Docker)
- Google Gemini API key → https://aistudio.google.com/app/apikey

---

### Option A — Docker Compose (Recommended)

```bash
# 1. Clone repo
git clone https://github.com/your-username/recipe-extractor.git
cd recipe-extractor

# 2. Set your API key
cp .env.example .env
# Edit .env and set GOOGLE_API_KEY=your_key_here

# 3. Start everything
docker-compose up --build

# App is now running:
# Frontend → http://localhost:3000
# Backend  → http://localhost:8000
# API Docs → http://localhost:8000/docs
```

---

### Option B — Manual (Local Dev)

#### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env:
#   GOOGLE_API_KEY=your_gemini_key
#   DATABASE_URL=postgresql://user:password@localhost:5432/recipe_db

# Create PostgreSQL database
psql -U postgres -c "CREATE DATABASE recipe_db;"
psql -U postgres -c "CREATE USER recipeuser WITH PASSWORD 'recipepass';"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE recipe_db TO recipeuser;"

# Run the server (tables auto-created on startup)
uvicorn main:app --reload --port 8000
```

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Set API URL (optional, defaults to http://localhost:8000)
echo "REACT_APP_API_URL=http://localhost:8000" > .env

# Start dev server
npm start
# → http://localhost:3000
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/api/extract` | Extract recipe from URL |
| GET | `/api/recipes` | List all saved recipes |
| GET | `/api/recipes/{id}` | Get single recipe by ID |
| POST | `/api/meal-plan` | Generate meal plan shopping list |

### POST `/api/extract`
```json
{ "url": "https://www.allrecipes.com/recipe/23891/grilled-cheese-sandwich/" }
```

### POST `/api/meal-plan`
```json
{ "recipe_ids": [1, 2, 3] }
```

Full interactive API docs: http://localhost:8000/docs

---

## 🚀 Deployment

### Backend → Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

railway login
railway init
railway add postgresql   # adds managed Postgres

# Set env vars in Railway dashboard:
#   GOOGLE_API_KEY = your_key
#   DATABASE_URL   = (auto-set by Railway Postgres plugin)

railway up
```

### Frontend → Vercel

```bash
cd frontend
npm install -g vercel
vercel

# When prompted:
#   Framework: Create React App
#   Build: npm run build
#   Output: build

# Set env var in Vercel dashboard:
#   REACT_APP_API_URL = https://your-railway-backend.railway.app
```

---

## 🐙 GitHub Push Steps

```bash
# 1. Initialize git (from project root)
cd recipe-extractor
git init

# 2. Create .gitignore
cat > .gitignore << 'EOF'
# Python
__pycache__/
*.py[cod]
venv/
.env
*.egg-info/

# Node
node_modules/
build/
.env.local
.env.production

# Misc
.DS_Store
*.log
pgdata/
EOF

# 3. Stage and commit
git add .
git commit -m "feat: initial commit — Recipe Extractor & Meal Planner"

# 4. Create repo on GitHub (via CLI or browser)
gh repo create recipe-extractor --public
# OR manually create at https://github.com/new

# 5. Push
git remote add origin https://github.com/YOUR_USERNAME/recipe-extractor.git
git branch -M main
git push -u origin main
```

---

## 🧪 Testing

```bash
# Test backend health
curl http://localhost:8000/health

# Test recipe extraction
curl -X POST http://localhost:8000/api/extract \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.allrecipes.com/recipe/23891/grilled-cheese-sandwich/"}'

# List saved recipes
curl http://localhost:8000/api/recipes
```

---

## ✅ Submission Checklist

- [x] FastAPI Python backend
- [x] PostgreSQL database with SQLAlchemy ORM
- [x] BeautifulSoup scraping (no external recipe APIs)
- [x] LangChain + Gemini LLM integration
- [x] All 5 LLM features: extraction, nutrition, substitutions, shopping list, related recipes
- [x] React frontend with Tab 1 (extract) + Tab 2 (history)
- [x] Details modal reused in both tabs
- [x] Meal Planner mode (bonus feature)
- [x] URL caching (repeated URLs return stored result)
- [x] Raw HTML stored (bonus)
- [x] Comprehensive error handling
- [x] Docker Compose for one-command setup
- [x] prompts/ folder with all LangChain templates
- [x] sample_data/ folder with JSON output
- [x] README with setup, endpoints, deployment, GitHub steps

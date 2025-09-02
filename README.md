# 🍲 Simple Recipe Recommender App

A **Flask web application** that recommends recipes based on user-provided ingredients.  
If no recipes are found in the database, the app queries the **Groq API** (LLM) to generate new recipes and saves them to MySQL for future use.  

---

## 🚀 Features
- Search recipes by entering one or more ingredients
- Fetches recipes from a **MySQL database**
- If not found, generates recipes using **Groq AI**
- Automatically saves new recipes back into the database
- Simple and clean UI (Flask + HTML/CSS/JS frontend)

---

## 🛠️ Tech Stack
- **Backend**: Flask (Python)
- **Database**: MySQL (ClearDB on Heroku or PlanetScale/Railway)
- **AI Model**: Groq API (`llama-3.3-70b-versatile` or supported models)
- **Frontend**: HTML, CSS, JavaScript
- **Deployment**: Heroku (with Gunicorn)

---

## 📦 Installation 

### Clone the repository
```bash
git clone https://github.com/praize-laurine/recipe-recommender.git
cd recipe-recommender




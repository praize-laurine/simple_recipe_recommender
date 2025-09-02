from flask import Flask, render_template, request, jsonify
import mysql.connector
from groq import Groq
import os

app = Flask(__name__)

# --- Database Configuration ---
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',          
    'password': 'r00t',   
    'database': 'recipe_recommender'
}

def get_db_connection():
    conn = mysql.connector.connect(**DB_CONFIG)
    return conn

# --- Groq Configuration ---
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/get_recipes', methods=['POST'])
def get_recipes():
    ingredients = request.json.get('ingredients')
    if not ingredients:
        return jsonify({'error': 'No ingredients provided'}), 400

    ingredients_str = ", ".join(ingredients)
    
    # 1. Try to find existing recipes in DB
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    search_query = "SELECT * FROM recipes WHERE " + " OR ".join(
        [f"ingredients_list LIKE '%%{ing.strip()}%%'" for ing in ingredients]
    )
    
    cursor.execute(search_query)
    db_recipes = cursor.fetchall()
    
    if db_recipes:
        print(f"Found {len(db_recipes)} recipes in DB for {ingredients_str}")
        conn.close()
        return jsonify({'recipes': db_recipes})

    # 2. If not found, ask Groq
    print(f"No existing recipes found for {ingredients_str}. Asking Groq...")
    prompt = f"Suggest 4 simple recipes with the following ingredients: {ingredients_str}. For each recipe, provide a title, a comma-separated list of key ingredients, and simple instructions. Format it clearly, for example: 'Title: [Title]\nIngredients: [List]\nInstructions: [Steps]\n\nTitle: [Title]...'"
    
    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",  
            messages=[
                {"role": "system", "content": "You are a helpful recipe assistant."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=500
        )
        
        ai_response_text = response.choices[0].message.content.strip()
        
        # Parse Groq's response
        new_recipes = parse_groq_response(ai_response_text)
        
        # Save new recipes to DB
        for recipe in new_recipes:
            insert_recipe_query = "INSERT INTO recipes (title, ingredients_list, instructions) VALUES (%s, %s, %s)"
            cursor.execute(insert_recipe_query, (recipe['title'], recipe['ingredients_list'], recipe['instructions']))
        conn.commit()
        
        print(f"Generated and saved {len(new_recipes)} new recipes from Groq.")
        conn.close()
        return jsonify({'recipes': new_recipes})

    except Exception as e:
        print(f"Groq API error: {e}")
        conn.close()
        return jsonify({'error': f"Failed to generate recipes: {e}"}), 500

def parse_groq_response(text_response):
    recipes = []
    # Split by double newline to separate recipes
    recipe_blocks = text_response.strip().split('\n\n')
    for block in recipe_blocks:
        title = ""
        ingredients_list = ""
        instructions = ""
        
        lines = block.split('\n')
        for line in lines:
            if line.startswith('Title:'):
                title = line.replace('Title:', '').strip()
            elif line.startswith('Ingredients:'):
                ingredients_list = line.replace('Ingredients:', '').strip()
            elif line.startswith('Instructions:'):
                instructions = line.replace('Instructions:', '').strip()
        
        if title and ingredients_list and instructions:
            recipes.append({
                'title': title,
                'ingredients_list': ingredients_list,
                'instructions': instructions
            })
    return recipes

if __name__ == '__main__':
    app.run(debug=True)

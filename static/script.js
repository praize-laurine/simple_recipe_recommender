let selectedIngredients = new Set(); // Using a Set to store unique ingredients

function addIngredient() {
    const inputElement = document.getElementById('ingredientInput');
    const ingredientText = inputElement.value.trim();

    if (ingredientText) {
        // Split by comma and add each ingredient
        ingredientText.split(',').forEach(ing => {
            const trimmedIng = ing.trim().toLowerCase();
            if (trimmedIng && !selectedIngredients.has(trimmedIng)) {
                selectedIngredients.add(trimmedIng);
            }
        });
        updateSelectedIngredientsDisplay();
        inputElement.value = ''; // Clear input field
    }
}

function removeIngredient(ingredient) {
    selectedIngredients.delete(ingredient);
    updateSelectedIngredientsDisplay();
}

function updateSelectedIngredientsDisplay() {
    const container = document.getElementById('selectedIngredients');
    container.innerHTML = ''; // Clear current display

    if (selectedIngredients.size === 0) {
        container.innerHTML = '<p style="color: #888; margin: 0;">Add ingredients using the input field above.</p>';
        return;
    }

    selectedIngredients.forEach(ingredient => {
        const tag = document.createElement('div');
        tag.classList.add('ingredient-tag');
        tag.innerHTML = `${ingredient} <span onclick="removeIngredient('${ingredient}')">&times;</span>`;
        container.appendChild(tag);
    });
}

async function getRecipes() {
    const container = document.getElementById('recipeCardsContainer');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const noRecipesMessage = document.getElementById('noRecipesMessage');
    
    container.innerHTML = ''; // Clear previous recipes
    noRecipesMessage.style.display = 'none'; // Hide initial message
    loadingIndicator.style.display = 'block'; // Show loading indicator

    if (selectedIngredients.size === 0) {
        alert("Please add at least one ingredient!");
        loadingIndicator.style.display = 'none';
        noRecipesMessage.style.display = 'block';
        return;
    }

    try {
        const response = await fetch('/get_recipes', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ ingredients: Array.from(selectedIngredients) }),
        });

        const data = await response.json();

        if (data.error) {
            container.innerHTML = `<p style="color: red;">Error: ${data.error}</p>`;
        } else if (data.recipes && data.recipes.length > 0) {
            data.recipes.forEach(recipe => {
                const recipeCard = document.createElement('div');
                recipeCard.classList.add('recipe-card');
                
                recipeCard.innerHTML = `
                    <h3>${recipe.title}</h3>
                    <p><strong>Ingredients:</strong> ${recipe.ingredients_list}</p>
                    <div class="instructions-preview">Click to see instructions...</div>
                    <div class="instructions-full" style="display: none;">
                        <h4>Instructions:</h4>
                        <p>${recipe.instructions}</p>
                    </div>
                `;
                recipeCard.addEventListener('click', () => toggleInstructions(recipeCard));
                
                container.appendChild(recipeCard);
            });
        } else {
            noRecipesMessage.textContent = "No recipes found for these ingredients. Try different ones!";
            noRecipesMessage.style.display = 'block';
        }

    } catch (error) {
        console.error('Error fetching recipes:', error);
        container.innerHTML = `<p style="color: red;">Failed to load recipes. Please try again.</p>`;
    } finally {
        loadingIndicator.style.display = 'none'; // Hide loading indicator
    }
}

function toggleInstructions(cardElement) {
    const preview = cardElement.querySelector('.instructions-preview');
    const fullInstructions = cardElement.querySelector('.instructions-full');

    if (fullInstructions.style.display === 'none') {
        fullInstructions.style.display = 'block';
        preview.style.display = 'none';
    } else {
        fullInstructions.style.display = 'none';
        preview.style.display = 'block';
    }
}

// Initialize the display
updateSelectedIngredientsDisplay();
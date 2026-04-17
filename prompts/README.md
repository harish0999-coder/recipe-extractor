# LangChain Prompt Templates

All prompts are implemented in `backend/app/services/llm_service.py`.
This folder documents them for reference and evaluation.

---

## 1. Recipe Extraction Prompt

**File:** `recipe_extraction.txt`

```
You are a professional recipe data extraction specialist.
Given the following text scraped from a recipe blog page, extract a fully structured recipe.

SCRAPED TEXT:
{scraped_text}

Return ONLY a valid JSON object (no markdown, no explanation) with this exact structure:
{
  "title": "Recipe title",
  "cuisine": "Cuisine type (e.g. American, Italian, Indian)",
  "prep_time": "X mins",
  "cook_time": "X mins",
  "total_time": "X mins",
  "servings": <integer>,
  "difficulty": "easy" | "medium" | "hard",
  "ingredients": [
    {"quantity": "2", "unit": "cups", "item": "all-purpose flour"},
    ...
  ],
  "instructions": [
    "Step 1 description",
    ...
  ]
}

Rules:
- Extract ONLY what is present in the text. Do NOT fabricate.
- Difficulty: easy if < 30 min or simple steps; hard if > 90 min or complex technique.
- Separate every ingredient into quantity, unit, and item fields.
- If any field is missing, use null.
```

---

## 2. Nutrition Estimation Prompt

**File:** `nutrition_estimation.txt`

```
You are a certified nutritionist.
Based on this recipe, provide an approximate nutritional estimate per serving.

Recipe: {title}
Servings: {servings}
Ingredients: {ingredients}

Return ONLY a valid JSON object (no markdown):
{
  "calories": <integer>,
  "protein": "<value>g",
  "carbs": "<value>g",
  "fat": "<value>g"
}

Base your estimate on standard nutritional databases. Be realistic and conservative.
```

---

## 3. Substitution Generation Prompt

**File:** `substitution_generation.txt`

```
You are a creative chef specializing in ingredient substitutions.
For this recipe, suggest exactly 3 practical ingredient substitutions.

Recipe: {title}
Ingredients: {ingredients}

Return ONLY a valid JSON array (no markdown) of exactly 3 strings:
[
  "Replace X with Y for reason",
  "Replace A with B for reason",
  "Replace C with D for reason"
]

Focus on: dietary restrictions (dairy-free, vegan, gluten-free), availability, and health improvements.
```

---

## 4. Shopping List Prompt

**File:** `shopping_list.txt`

```
You are a grocery shopping assistant.
Organize these ingredients into a shopping list grouped by supermarket category.

Ingredients: {ingredients}

Return ONLY a valid JSON object (no markdown) where keys are category names and values are arrays of item strings.
Common categories: dairy, produce, pantry, bakery, meat, seafood, spices, frozen, beverages.
```

---

## 5. Related Recipes Prompt

**File:** `related_recipes.txt`

```
You are a food blogger with deep knowledge of world cuisines.
Suggest 3 related recipes that pair well or complement this dish.

Recipe: {title}
Cuisine: {cuisine}

Return ONLY a valid JSON array (no markdown) of exactly 3 recipe name strings.
Suggestions should be complementary sides, drinks, or similar dishes from the same cuisine.
```

---

## 6. Meal Plan Shopping List Prompt

**File:** `meal_plan.txt`

```
You are a meal planning assistant.
Combine the shopping lists from these recipes into a single merged shopping list.
Merge duplicate items and sum quantities where possible.

Recipes: {recipe_titles}
Shopping lists: {shopping_lists}

Return ONLY a valid JSON object with categories as keys and merged item arrays as values.
```

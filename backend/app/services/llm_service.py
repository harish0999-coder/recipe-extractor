import json
import re
import logging
from typing import Dict, Any

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.prompts import PromptTemplate
from langchain.chains import LLMChain

from app.config import get_settings

logger = logging.getLogger(__name__)

settings = get_settings()


def _get_llm() -> ChatGoogleGenerativeAI:
    return ChatGoogleGenerativeAI(
        model="gemini-1.5-flash",
        google_api_key=settings.google_api_key,
        temperature=0.2,
        convert_system_message_to_human=True,
    )


def _extract_json(text: str) -> Dict[str, Any]:
    """Strip markdown fences and parse JSON from LLM response."""
    text = text.strip()
    # Remove ```json ... ``` or ``` ... ```
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    text = text.strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError as e:
        logger.error(f"JSON parse error: {e}\nRaw text: {text[:500]}")
        raise ValueError(f"LLM returned invalid JSON: {e}")


# ---------------------------------------------------------------------------
# PROMPT TEMPLATES (also saved separately in prompts/ folder)
# ---------------------------------------------------------------------------

RECIPE_EXTRACTION_TEMPLATE = """
You are a professional recipe data extraction specialist.
Given the following text scraped from a recipe blog page, extract a fully structured recipe.

SCRAPED TEXT:
{scraped_text}

Return ONLY a valid JSON object (no markdown, no explanation) with this exact structure:
{{
  "title": "Recipe title",
  "cuisine": "Cuisine type (e.g. American, Italian, Indian)",
  "prep_time": "X mins",
  "cook_time": "X mins",
  "total_time": "X mins",
  "servings": <integer>,
  "difficulty": "easy" | "medium" | "hard",
  "ingredients": [
    {{"quantity": "2", "unit": "cups", "item": "all-purpose flour"}},
    ...
  ],
  "instructions": [
    "Step 1 description",
    "Step 2 description",
    ...
  ]
}}

Rules:
- Extract ONLY what is present in the text. Do NOT fabricate.
- Difficulty: easy if < 30 min or simple steps; hard if > 90 min or complex technique.
- Separate every ingredient into quantity, unit, and item fields.
- If any field is missing, use null.
"""

NUTRITION_TEMPLATE = """
You are a certified nutritionist.
Based on this recipe, provide an approximate nutritional estimate per serving.

Recipe: {title}
Servings: {servings}
Ingredients: {ingredients}

Return ONLY a valid JSON object (no markdown):
{{
  "calories": <integer>,
  "protein": "<value>g",
  "carbs": "<value>g",
  "fat": "<value>g"
}}

Base your estimate on standard nutritional databases. Be realistic and conservative.
"""

SUBSTITUTION_TEMPLATE = """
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
"""

SHOPPING_LIST_TEMPLATE = """
You are a grocery shopping assistant.
Organize these ingredients into a shopping list grouped by supermarket category.

Ingredients: {ingredients}

Return ONLY a valid JSON object (no markdown) where keys are category names and values are arrays of item strings:
{{
  "dairy": ["item1", "item2"],
  "produce": ["item3"],
  "pantry": ["item4", "item5"],
  "bakery": ["item6"],
  "meat": ["item7"],
  "spices": ["item8"]
}}

Use only categories that have items. Common categories: dairy, produce, pantry, bakery, meat, seafood, spices, frozen, beverages.
"""

RELATED_RECIPES_TEMPLATE = """
You are a food blogger with deep knowledge of world cuisines.
Suggest 3 related recipes that pair well or complement this dish.

Recipe: {title}
Cuisine: {cuisine}

Return ONLY a valid JSON array (no markdown) of exactly 3 recipe name strings:
["Recipe One", "Recipe Two", "Recipe Three"]

Suggestions should be complementary sides, drinks, or similar dishes from the same cuisine.
"""

MEAL_PLAN_TEMPLATE = """
You are a meal planning assistant.
Combine the shopping lists from these recipes into a single merged shopping list.
Merge duplicate items and sum quantities where possible.

Recipes: {recipe_titles}
Shopping lists: {shopping_lists}

Return ONLY a valid JSON object (no markdown) with categories as keys and merged item arrays as values:
{{
  "dairy": ["merged item1"],
  "produce": ["merged item2"],
  ...
}}
"""


# ---------------------------------------------------------------------------
# Service Functions
# ---------------------------------------------------------------------------

def extract_recipe_data(scraped_text: str) -> Dict[str, Any]:
    """Use LLM to extract structured recipe from scraped text."""
    llm = _get_llm()
    prompt = PromptTemplate(
        input_variables=["scraped_text"],
        template=RECIPE_EXTRACTION_TEMPLATE,
    )
    chain = LLMChain(llm=llm, prompt=prompt)
    # Truncate to avoid token limits
    truncated = scraped_text[:12000] if len(scraped_text) > 12000 else scraped_text
    result = chain.run(scraped_text=truncated)
    return _extract_json(result)


def generate_nutrition(title: str, servings: int, ingredients: list) -> Dict[str, Any]:
    """Use LLM to estimate nutrition per serving."""
    llm = _get_llm()
    prompt = PromptTemplate(
        input_variables=["title", "servings", "ingredients"],
        template=NUTRITION_TEMPLATE,
    )
    chain = LLMChain(llm=llm, prompt=prompt)
    result = chain.run(
        title=title,
        servings=servings or 1,
        ingredients=json.dumps(ingredients),
    )
    return _extract_json(result)


def generate_substitutions(title: str, ingredients: list) -> list:
    """Use LLM to generate 3 ingredient substitutions."""
    llm = _get_llm()
    prompt = PromptTemplate(
        input_variables=["title", "ingredients"],
        template=SUBSTITUTION_TEMPLATE,
    )
    chain = LLMChain(llm=llm, prompt=prompt)
    result = chain.run(title=title, ingredients=json.dumps(ingredients))
    data = _extract_json(result)
    return data if isinstance(data, list) else []


def generate_shopping_list(ingredients: list) -> Dict[str, list]:
    """Use LLM to generate categorized shopping list."""
    llm = _get_llm()
    prompt = PromptTemplate(
        input_variables=["ingredients"],
        template=SHOPPING_LIST_TEMPLATE,
    )
    chain = LLMChain(llm=llm, prompt=prompt)
    result = chain.run(ingredients=json.dumps(ingredients))
    return _extract_json(result)


def generate_related_recipes(title: str, cuisine: str) -> list:
    """Use LLM to suggest 3 related recipes."""
    llm = _get_llm()
    prompt = PromptTemplate(
        input_variables=["title", "cuisine"],
        template=RELATED_RECIPES_TEMPLATE,
    )
    chain = LLMChain(llm=llm, prompt=prompt)
    result = chain.run(title=title, cuisine=cuisine or "General")
    data = _extract_json(result)
    return data if isinstance(data, list) else []


def generate_meal_plan_shopping_list(recipe_titles: list, shopping_lists: list) -> Dict[str, list]:
    """Use LLM to merge shopping lists for meal planning."""
    llm = _get_llm()
    prompt = PromptTemplate(
        input_variables=["recipe_titles", "shopping_lists"],
        template=MEAL_PLAN_TEMPLATE,
    )
    chain = LLMChain(llm=llm, prompt=prompt)
    result = chain.run(
        recipe_titles=json.dumps(recipe_titles),
        shopping_lists=json.dumps(shopping_lists),
    )
    return _extract_json(result)

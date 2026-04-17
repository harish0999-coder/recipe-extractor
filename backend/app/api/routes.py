import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.schemas import (
    RecipeExtractRequest,
    RecipeResponse,
    RecipeListItem,
    MealPlanRequest,
    MealPlanResponse,
)
from app.services import crud, scraper, llm_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["recipes"])


@router.post("/extract", response_model=RecipeResponse, status_code=status.HTTP_201_CREATED)
def extract_recipe(request: RecipeExtractRequest, db: Session = Depends(get_db)):
    """
    Accept a recipe URL, scrape it, process with LLM, store in DB, and return structured data.
    If the URL was already processed, return the cached result.
    """
    url = str(request.url).strip()

    # Check cache first
    existing = crud.get_recipe_by_url(db, url)
    if existing:
        logger.info(f"Cache hit for URL: {url}")
        return existing

    # 1. Scrape
    try:
        scraped_text, raw_html = scraper.scrape_url(url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Scraping failed: {e}")
        raise HTTPException(status_code=502, detail=f"Failed to scrape URL: {str(e)}")

    # 2. LLM – Extract core recipe
    try:
        recipe_data = llm_service.extract_recipe_data(scraped_text)
    except Exception as e:
        logger.error(f"LLM extraction failed: {e}")
        raise HTTPException(status_code=500, detail=f"LLM extraction failed: {str(e)}")

    title = recipe_data.get("title", "Unknown Recipe")
    cuisine = recipe_data.get("cuisine", "")
    servings = recipe_data.get("servings", 1)
    ingredients = recipe_data.get("ingredients", [])

    # 3. LLM – Parallel enhancements (each in try/except to not fail the whole request)
    nutrition = {}
    substitutions = []
    shopping_list = {}
    related_recipes = []

    try:
        nutrition = llm_service.generate_nutrition(title, servings, ingredients)
    except Exception as e:
        logger.warning(f"Nutrition generation failed: {e}")

    try:
        substitutions = llm_service.generate_substitutions(title, ingredients)
    except Exception as e:
        logger.warning(f"Substitution generation failed: {e}")

    try:
        shopping_list = llm_service.generate_shopping_list(ingredients)
    except Exception as e:
        logger.warning(f"Shopping list generation failed: {e}")

    try:
        related_recipes = llm_service.generate_related_recipes(title, cuisine)
    except Exception as e:
        logger.warning(f"Related recipes generation failed: {e}")

    # 4. Store in DB
    recipe = crud.create_recipe(
        db,
        url=url,
        raw_html=raw_html,
        title=title,
        cuisine=cuisine,
        prep_time=recipe_data.get("prep_time"),
        cook_time=recipe_data.get("cook_time"),
        total_time=recipe_data.get("total_time"),
        servings=servings,
        difficulty=recipe_data.get("difficulty"),
        ingredients=ingredients,
        instructions=recipe_data.get("instructions", []),
        nutrition_estimate=nutrition,
        substitutions=substitutions,
        shopping_list=shopping_list,
        related_recipes=related_recipes,
    )

    return recipe


@router.get("/recipes", response_model=List[RecipeListItem])
def list_recipes(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    """Return all saved recipes (history view)."""
    return crud.get_all_recipes(db, skip=skip, limit=limit)


@router.get("/recipes/{recipe_id}", response_model=RecipeResponse)
def get_recipe(recipe_id: int, db: Session = Depends(get_db)):
    """Return full details for a single saved recipe."""
    recipe = crud.get_recipe_by_id(db, recipe_id)
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")
    return recipe


@router.post("/meal-plan", response_model=MealPlanResponse)
def create_meal_plan(request: MealPlanRequest, db: Session = Depends(get_db)):
    """Generate a combined shopping list for selected recipes."""
    if len(request.recipe_ids) < 2 or len(request.recipe_ids) > 5:
        raise HTTPException(status_code=400, detail="Select between 2 and 5 recipes for a meal plan.")

    recipes = crud.get_recipes_by_ids(db, request.recipe_ids)
    if not recipes:
        raise HTTPException(status_code=404, detail="No matching recipes found.")

    titles = [r.title for r in recipes if r.title]
    shopping_lists = [r.shopping_list for r in recipes if r.shopping_list]

    try:
        merged = llm_service.generate_meal_plan_shopping_list(titles, shopping_lists)
    except Exception as e:
        # Fallback: simple merge without LLM
        merged = {}
        for sl in shopping_lists:
            if isinstance(sl, dict):
                for category, items in sl.items():
                    merged.setdefault(category, [])
                    for item in items:
                        if item not in merged[category]:
                            merged[category].append(item)

    return MealPlanResponse(recipe_titles=titles, combined_shopping_list=merged)

from pydantic import BaseModel, HttpUrl
from typing import Optional, List, Dict, Any
from datetime import datetime


class Ingredient(BaseModel):
    quantity: str
    unit: str
    item: str


class NutritionEstimate(BaseModel):
    calories: Optional[int] = None
    protein: Optional[str] = None
    carbs: Optional[str] = None
    fat: Optional[str] = None


class RecipeExtractRequest(BaseModel):
    url: str


class RecipeResponse(BaseModel):
    id: int
    url: str
    title: Optional[str] = None
    cuisine: Optional[str] = None
    prep_time: Optional[str] = None
    cook_time: Optional[str] = None
    total_time: Optional[str] = None
    servings: Optional[int] = None
    difficulty: Optional[str] = None
    ingredients: Optional[List[Dict[str, Any]]] = None
    instructions: Optional[List[str]] = None
    nutrition_estimate: Optional[Dict[str, Any]] = None
    substitutions: Optional[List[str]] = None
    shopping_list: Optional[Dict[str, List[str]]] = None
    related_recipes: Optional[List[str]] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class RecipeListItem(BaseModel):
    id: int
    url: str
    title: Optional[str] = None
    cuisine: Optional[str] = None
    difficulty: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class MealPlanRequest(BaseModel):
    recipe_ids: List[int]


class MealPlanResponse(BaseModel):
    recipe_titles: List[str]
    combined_shopping_list: Dict[str, List[str]]

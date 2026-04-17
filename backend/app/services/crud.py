from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import List, Optional
from app.models.recipe import Recipe


def get_recipe_by_url(db: Session, url: str) -> Optional[Recipe]:
    return db.query(Recipe).filter(Recipe.url == url).first()


def get_recipe_by_id(db: Session, recipe_id: int) -> Optional[Recipe]:
    return db.query(Recipe).filter(Recipe.id == recipe_id).first()


def get_all_recipes(db: Session, skip: int = 0, limit: int = 100) -> List[Recipe]:
    return (
        db.query(Recipe)
        .order_by(Recipe.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def create_recipe(db: Session, **kwargs) -> Recipe:
    recipe = Recipe(**kwargs)
    db.add(recipe)
    try:
        db.commit()
        db.refresh(recipe)
    except IntegrityError:
        db.rollback()
        # URL already exists — return existing
        return get_recipe_by_url(db, kwargs.get("url"))
    return recipe


def update_recipe(db: Session, recipe: Recipe, **kwargs) -> Recipe:
    for key, value in kwargs.items():
        setattr(recipe, key, value)
    db.commit()
    db.refresh(recipe)
    return recipe


def get_recipes_by_ids(db: Session, ids: List[int]) -> List[Recipe]:
    return db.query(Recipe).filter(Recipe.id.in_(ids)).all()

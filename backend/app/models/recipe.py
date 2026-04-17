from sqlalchemy import Column, Integer, String, Text, DateTime, JSON
from sqlalchemy.sql import func
from app.db.database import Base


class Recipe(Base):
    __tablename__ = "recipes"

    id = Column(Integer, primary_key=True, index=True)
    url = Column(String(2048), unique=True, nullable=False, index=True)
    raw_html = Column(Text, nullable=True)  # Bonus: store raw HTML

    # Core recipe fields
    title = Column(String(512), nullable=True)
    cuisine = Column(String(256), nullable=True)
    prep_time = Column(String(64), nullable=True)
    cook_time = Column(String(64), nullable=True)
    total_time = Column(String(64), nullable=True)
    servings = Column(Integer, nullable=True)
    difficulty = Column(String(32), nullable=True)

    # JSON fields
    ingredients = Column(JSON, nullable=True)    # list of {quantity, unit, item}
    instructions = Column(JSON, nullable=True)   # list of strings
    nutrition_estimate = Column(JSON, nullable=True)  # {calories, protein, carbs, fat}
    substitutions = Column(JSON, nullable=True)  # list of strings
    shopping_list = Column(JSON, nullable=True)  # {category: [items]}
    related_recipes = Column(JSON, nullable=True)  # list of strings

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000,
});

export const extractRecipe = async (url) => {
  const response = await api.post("/api/extract", { url });
  return response.data;
};

export const listRecipes = async () => {
  const response = await api.get("/api/recipes");
  return response.data;
};

export const getRecipe = async (id) => {
  const response = await api.get(`/api/recipes/${id}`);
  return response.data;
};

export const createMealPlan = async (recipeIds) => {
  const response = await api.post("/api/meal-plan", { recipe_ids: recipeIds });
  return response.data;
};

export default api;

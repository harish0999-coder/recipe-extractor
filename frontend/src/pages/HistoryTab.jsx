import React, { useState, useEffect, useCallback } from "react";
import { listRecipes, getRecipe, createMealPlan } from "../utils/api";
import RecipeModal from "../components/RecipeModal";
import MealPlanModal from "../components/MealPlanModal";
import styles from "./HistoryTab.module.css";

const DIFF_COLOR = { easy: "green", medium: "amber", hard: "red" };

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric",
  });
}

export default function HistoryTab() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  // Meal planner state
  const [selectedIds, setSelectedIds] = useState([]);
  const [mealPlanLoading, setMealPlanLoading] = useState(false);
  const [mealPlan, setMealPlan] = useState(null);
  const [mealPlanError, setMealPlanError] = useState("");

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listRecipes();
      setRecipes(data);
    } catch (e) {
      setError("Failed to load saved recipes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRecipes(); }, [fetchRecipes]);

  const openDetails = async (id) => {
    setModalLoading(true);
    try {
      const data = await getRecipe(id);
      setSelectedRecipe(data);
    } catch {
      alert("Failed to load recipe details.");
    } finally {
      setModalLoading(false);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setMealPlanError("");
  };

  const handleGeneratePlan = async () => {
    if (selectedIds.length < 2) { setMealPlanError("Select at least 2 recipes."); return; }
    if (selectedIds.length > 5) { setMealPlanError("Select at most 5 recipes."); return; }
    setMealPlanLoading(true);
    setMealPlanError("");
    try {
      const data = await createMealPlan(selectedIds);
      setMealPlan(data);
    } catch (e) {
      setMealPlanError(e.response?.data?.detail || "Failed to generate meal plan.");
    } finally {
      setMealPlanLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* Meal planner toolbar */}
      {recipes.length > 0 && (
        <div className={styles.toolbar}>
          <div className={styles.toolbarLeft}>
            <span className={styles.toolbarIcon}>🗓</span>
            <span className={styles.toolbarLabel}>Meal Planner</span>
            <span className={styles.toolbarHint}>Select 2–5 recipes to generate a combined shopping list</span>
          </div>
          <div className={styles.toolbarRight}>
            {selectedIds.length > 0 && (
              <span className={styles.selectedCount}>{selectedIds.length} selected</span>
            )}
            {selectedIds.length > 0 && (
              <button className={styles.clearSelBtn} onClick={() => setSelectedIds([])}>Clear</button>
            )}
            <button
              className={styles.mealPlanBtn}
              onClick={handleGeneratePlan}
              disabled={selectedIds.length < 2 || mealPlanLoading}
            >
              {mealPlanLoading ? <span className={styles.btnSpinner} /> : "Generate Plan"}
            </button>
          </div>
        </div>
      )}

      {mealPlanError && (
        <div className={styles.mealPlanError}>⚠ {mealPlanError}</div>
      )}

      {/* Content */}
      {loading ? (
        <div className={styles.loadingWrap}>
          <div className={styles.spinner} />
          <p>Loading saved recipes…</p>
        </div>
      ) : error ? (
        <div className={styles.errorBox}>{error}</div>
      ) : recipes.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>📭</span>
          <h3>No saved recipes yet</h3>
          <p>Head to the Extract tab to process your first recipe URL.</p>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.checkCol}>✓</th>
                <th>Title</th>
                <th>Cuisine</th>
                <th>Difficulty</th>
                <th>Date Extracted</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {recipes.map((r) => {
                const isSelected = selectedIds.includes(r.id);
                return (
                  <tr
                    key={r.id}
                    className={`${styles.row} ${isSelected ? styles.rowSelected : ""}`}
                  >
                    <td className={styles.checkCol}>
                      <label className={styles.checkLabel}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(r.id)}
                          className={styles.checkbox}
                        />
                        <span className={styles.checkmark} />
                      </label>
                    </td>
                    <td className={styles.titleCell}>
                      <span className={styles.recipeTitle}>{r.title || "Untitled"}</span>
                      <span className={styles.recipeUrl}>{r.url}</span>
                    </td>
                    <td>
                      {r.cuisine ? (
                        <span className={styles.cuisinePill}>{r.cuisine}</span>
                      ) : "—"}
                    </td>
                    <td>
                      {r.difficulty ? (
                        <span
                          className={styles.diffBadge}
                          data-color={DIFF_COLOR[r.difficulty] || "amber"}
                        >
                          {r.difficulty}
                        </span>
                      ) : "—"}
                    </td>
                    <td className={styles.dateCell}>{formatDate(r.created_at)}</td>
                    <td className={styles.actionCell}>
                      <button
                        className={styles.detailsBtn}
                        onClick={() => openDetails(r.id)}
                        disabled={modalLoading}
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Recipe detail modal */}
      {selectedRecipe && (
        <RecipeModal recipe={selectedRecipe} onClose={() => setSelectedRecipe(null)} />
      )}

      {/* Meal plan modal */}
      {mealPlan && (
        <MealPlanModal plan={mealPlan} onClose={() => setMealPlan(null)} />
      )}
    </div>
  );
}

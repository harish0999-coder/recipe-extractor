import React, { useState } from "react";
import { extractRecipe } from "../utils/api";
import RecipeCard from "../components/RecipeCard";
import styles from "./ExtractTab.module.css";

const PLACEHOLDER_URLS = [
  "https://www.allrecipes.com/recipe/23891/grilled-cheese-sandwich/",
  "https://www.simplyrecipes.com/recipes/homemade_pizza/",
  "https://www.bbcgoodfood.com/recipes/classic-spaghetti-carbonara",
];

function LoadingState() {
  return (
    <div className={styles.loadingWrap}>
      <div className={styles.spinner} />
      <p className={styles.loadingText}>Scraping page & extracting recipe with AI…</p>
      <p className={styles.loadingHint}>This may take 15–30 seconds</p>
    </div>
  );
}

export default function ExtractTab() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState("");

  const handleExtract = async () => {
    const trimmed = url.trim();
    if (!trimmed) { setError("Please enter a recipe URL."); return; }
    if (!trimmed.startsWith("http")) { setError("URL must start with http:// or https://"); return; }

    setLoading(true);
    setError("");
    setRecipe(null);

    try {
      const data = await extractRecipe(trimmed);
      setRecipe(data);
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || "Failed to extract recipe.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => { if (e.key === "Enter") handleExtract(); };

  return (
    <div className={styles.container}>
      {/* Input Area */}
      <div className={styles.inputSection}>
        <div className={styles.inputCard}>
          <h2 className={styles.inputTitle}>Extract a Recipe</h2>
          <p className={styles.inputDesc}>
            Paste any recipe blog URL and our AI will extract and structure it for you.
          </p>
          <div className={styles.inputRow}>
            <div className={styles.inputWrapper}>
              <span className={styles.inputIcon}>🔗</span>
              <input
                className={styles.urlInput}
                type="url"
                placeholder="https://www.allrecipes.com/recipe/..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
                aria-label="Recipe URL"
              />
              {url && (
                <button className={styles.clearBtn} onClick={() => setUrl("")} aria-label="Clear">✕</button>
              )}
            </div>
            <button
              className={styles.extractBtn}
              onClick={handleExtract}
              disabled={loading || !url.trim()}
            >
              {loading ? <span className={styles.btnSpinner} /> : "Extract Recipe"}
            </button>
          </div>

          {/* Quick pick examples */}
          <div className={styles.examples}>
            <span className={styles.examplesLabel}>Try:</span>
            {PLACEHOLDER_URLS.map((u) => {
              const name = u.split("/recipe/")[1]?.replace(/\//g, "")?.replace(/-/g, " ") || u;
              return (
                <button key={u} className={styles.exampleChip} onClick={() => setUrl(u)}>
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className={styles.error} role="alert">
          <span>⚠</span> {error}
        </div>
      )}

      {/* Loading */}
      {loading && <LoadingState />}

      {/* Result */}
      {recipe && !loading && (
        <div className={styles.result}>
          <div className={styles.resultHeader}>
            <span className={styles.resultCheck}>✓</span>
            <span>Recipe extracted successfully</span>
          </div>
          <RecipeCard recipe={recipe} />
        </div>
      )}
    </div>
  );
}

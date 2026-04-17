import React from "react";
import styles from "./RecipeCard.module.css";

const Badge = ({ children, color }) => (
  <span className={styles.badge} data-color={color}>{children}</span>
);

const Section = ({ title, icon, children }) => (
  <div className={styles.section}>
    <h3 className={styles.sectionTitle}><span>{icon}</span>{title}</h3>
    {children}
  </div>
);

export default function RecipeCard({ recipe }) {
  if (!recipe) return null;

  const {
    title, cuisine, prep_time, cook_time, total_time, servings, difficulty,
    ingredients, instructions, nutrition_estimate, substitutions,
    shopping_list, related_recipes,
  } = recipe;

  const difficultyColor = { easy: "green", medium: "amber", hard: "red" }[difficulty] || "amber";

  return (
    <div className={styles.card}>
      {/* Header */}
      <div className={styles.header}>
        <h2 className={styles.title}>{title || "Untitled Recipe"}</h2>
        <div className={styles.badges}>
          {cuisine && <Badge color="blue">{cuisine}</Badge>}
          {difficulty && <Badge color={difficultyColor}>{difficulty}</Badge>}
        </div>
        <div className={styles.metaRow}>
          {prep_time && <div className={styles.metaItem}><span className={styles.metaIcon}>⏱</span><span className={styles.metaLabel}>Prep</span><span className={styles.metaVal}>{prep_time}</span></div>}
          {cook_time && <div className={styles.metaItem}><span className={styles.metaIcon}>🔥</span><span className={styles.metaLabel}>Cook</span><span className={styles.metaVal}>{cook_time}</span></div>}
          {total_time && <div className={styles.metaItem}><span className={styles.metaIcon}>⏰</span><span className={styles.metaLabel}>Total</span><span className={styles.metaVal}>{total_time}</span></div>}
          {servings && <div className={styles.metaItem}><span className={styles.metaIcon}>🍽</span><span className={styles.metaLabel}>Serves</span><span className={styles.metaVal}>{servings}</span></div>}
        </div>
      </div>

      <div className={styles.body}>
        {/* Nutrition */}
        {nutrition_estimate && (
          <Section title="Nutrition per Serving" icon="📊">
            <div className={styles.nutritionGrid}>
              {[
                { label: "Calories", val: nutrition_estimate.calories, unit: "kcal" },
                { label: "Protein", val: nutrition_estimate.protein, unit: "" },
                { label: "Carbs",   val: nutrition_estimate.carbs,   unit: "" },
                { label: "Fat",     val: nutrition_estimate.fat,     unit: "" },
              ].map(({ label, val, unit }) => val && (
                <div className={styles.nutritionItem} key={label}>
                  <span className={styles.nutritionVal}>{val}{unit}</span>
                  <span className={styles.nutritionLabel}>{label}</span>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Ingredients */}
        {ingredients?.length > 0 && (
          <Section title="Ingredients" icon="🧂">
            <ul className={styles.ingredientList}>
              {ingredients.map((ing, i) => (
                <li key={i} className={styles.ingredientItem}>
                  <span className={styles.ingredientQty}>{ing.quantity} {ing.unit}</span>
                  <span className={styles.ingredientName}>{ing.item}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Instructions */}
        {instructions?.length > 0 && (
          <Section title="Instructions" icon="📋">
            <ol className={styles.instructionList}>
              {instructions.map((step, i) => (
                <li key={i} className={styles.instructionItem}>
                  <span className={styles.stepNum}>{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </Section>
        )}

        {/* Substitutions */}
        {substitutions?.length > 0 && (
          <Section title="Ingredient Substitutions" icon="🔄">
            <ul className={styles.subList}>
              {substitutions.map((sub, i) => (
                <li key={i} className={styles.subItem}>
                  <span className={styles.subIcon}>✦</span>{sub}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Shopping List */}
        {shopping_list && Object.keys(shopping_list).length > 0 && (
          <Section title="Shopping List" icon="🛒">
            <div className={styles.shoppingGrid}>
              {Object.entries(shopping_list).map(([category, items]) => (
                <div key={category} className={styles.shoppingCategory}>
                  <h4 className={styles.categoryName}>{category}</h4>
                  <ul>
                    {items.map((item, i) => (
                      <li key={i} className={styles.shoppingItem}>
                        <span className={styles.checkBox}>☐</span>{item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Related Recipes */}
        {related_recipes?.length > 0 && (
          <Section title="You Might Also Like" icon="💡">
            <div className={styles.relatedGrid}>
              {related_recipes.map((name, i) => (
                <div key={i} className={styles.relatedCard}>
                  <span className={styles.relatedEmoji}>🍴</span>
                  <span>{name}</span>
                </div>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}

import React, { useEffect } from "react";
import styles from "./MealPlanModal.module.css";

export default function MealPlanModal({ plan, onClose }) {
  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (!plan) return null;

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close">✕</button>
        <div className={styles.header}>
          <span className={styles.icon}>🗓</span>
          <div>
            <h2 className={styles.title}>Meal Plan Shopping List</h2>
            <p className={styles.subtitle}>Combined for: {plan.recipe_titles.join(", ")}</p>
          </div>
        </div>
        <div className={styles.body}>
          {Object.entries(plan.combined_shopping_list).map(([category, items]) => (
            <div key={category} className={styles.category}>
              <h3 className={styles.catName}>{category}</h3>
              <ul className={styles.itemList}>
                {items.map((item, i) => (
                  <li key={i} className={styles.item}>
                    <span className={styles.check}>☐</span> {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

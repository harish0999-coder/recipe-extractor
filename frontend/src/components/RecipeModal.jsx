import React, { useEffect } from "react";
import RecipeCard from "./RecipeCard";
import styles from "./RecipeModal.module.css";

export default function RecipeModal({ recipe, onClose }) {
  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close">✕</button>
        <div className={styles.scrollArea}>
          <RecipeCard recipe={recipe} />
        </div>
      </div>
    </div>
  );
}

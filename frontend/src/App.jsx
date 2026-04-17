import React, { useState } from "react";
import ExtractTab from "./pages/ExtractTab";
import HistoryTab from "./pages/HistoryTab";
import "./index.css";
import styles from "./App.module.css";

export default function App() {
  const [activeTab, setActiveTab] = useState("extract");

  return (
    <div className={styles.app}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>🍳</span>
            <div>
              <span className={styles.logoText}>RecipeAI</span>
              <span className={styles.logoTagline}>Extractor & Meal Planner</span>
            </div>
          </div>

          <nav className={styles.nav}>
            <button
              className={`${styles.navBtn} ${activeTab === "extract" ? styles.navBtnActive : ""}`}
              onClick={() => setActiveTab("extract")}
            >
              <span>✦</span> Extract Recipe
            </button>
            <button
              className={`${styles.navBtn} ${activeTab === "history" ? styles.navBtnActive : ""}`}
              onClick={() => setActiveTab("history")}
            >
              <span>📚</span> Saved Recipes
            </button>
          </nav>
        </div>
      </header>

      {/* Main */}
      <main className={styles.main}>
        {activeTab === "extract" ? <ExtractTab /> : <HistoryTab />}
      </main>

      {/* Footer */}
      <footer className={styles.footer}>
        <span>Built with FastAPI · LangChain · Gemini · PostgreSQL · React</span>
      </footer>
    </div>
  );
}

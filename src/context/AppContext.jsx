
import { createContext, useContext, useState } from "react";

const AppContext = createContext();

export function AppProvider({ children }) {
  const [favorites, setFavorites] = useState(() =>
    JSON.parse(localStorage.getItem("wordverse-favorites") || "[]")
  );

  const [history, setHistory] = useState(() =>
    JSON.parse(localStorage.getItem("wordverse-history") || "[]")
  );

  const [darkMode, setDarkMode] = useState(() =>
    localStorage.getItem("wordverse-theme") === "dark"
  );

  const toggleDarkMode = () => {
    setDarkMode((current) => {
      const updated = !current;
      localStorage.setItem("wordverse-theme", updated ? "dark" : "light");
      return updated;
    });
  };

  const saveFavorite = (word) => {
    const exists = favorites.some(
      (item) => item.toLowerCase() === word.toLowerCase()
    );

    const updated = exists
      ? favorites.filter((item) => item.toLowerCase() !== word.toLowerCase())
      : [...favorites, word];

    setFavorites(updated);
    localStorage.setItem("wordverse-favorites", JSON.stringify(updated));
  };

  const addHistory = (word) => {
    const updated = [
      word,
      ...history.filter(
        (item) => item.toLowerCase() !== word.toLowerCase()
      ),
    ].slice(0, 50);

    setHistory(updated);
    localStorage.setItem("wordverse-history", JSON.stringify(updated));
  };

  return (
    <AppContext.Provider
      value={{
        favorites,
        history,
        darkMode,
        toggleDarkMode,
        saveFavorite,
        addHistory,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);

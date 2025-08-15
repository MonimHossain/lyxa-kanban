import { useEffect, useState } from "react";

export function useContextMenu() {
  const [menu, setMenu] = useState(null);
  useEffect(() => {
    const close = () => setMenu(null);
    window.addEventListener("click", close);
    window.addEventListener("contextmenu", (e) => {
      if (e.target?.closest?.("[data-card]") == null) setMenu(null);
    });
    return () => {
      window.removeEventListener("click", close);
    };
  }, []);
  return { menu, setMenu };
}

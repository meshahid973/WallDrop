import { useEffect, useState } from "react";

function isDocumentActive() {
  return (
    document.visibilityState !== "hidden" &&
    document.hasFocus()
  );
}

export function useDocumentVisibility() {
  const [active, setActive] = useState(isDocumentActive);

  useEffect(() => {
    function update() {
      setActive(isDocumentActive());
    }

    document.addEventListener("visibilitychange", update);
    window.addEventListener("focus", update);
    window.addEventListener("blur", update);

    return () => {
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("focus", update);
      window.removeEventListener("blur", update);
    };
  }, []);

  return active;
}

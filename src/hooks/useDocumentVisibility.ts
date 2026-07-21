import { useEffect, useState } from "react";

function isDocumentVisible() {
  return document.visibilityState !== "hidden";
}

export function useDocumentVisibility() {
  const [visible, setVisible] = useState(isDocumentVisible);

  useEffect(() => {
    function update() {
      setVisible(isDocumentVisible());
    }

    document.addEventListener("visibilitychange", update);

    return () => {
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return visible;
}

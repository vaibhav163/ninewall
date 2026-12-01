import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Scrolls to the top whenever the PATHNAME changes (a new page opens).
// Search-param changes (e.g. /projects filters) deliberately do NOT scroll,
// so visitors can keep filtering without the page jumping.
export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

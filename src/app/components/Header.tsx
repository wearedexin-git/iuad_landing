import { useEffect, useState } from "react";
import { BrandIdentity } from "./BrandIdentity";
import { CTAButton } from "./CTAButton";

export function Header({ onBookClick }: { onBookClick: () => void }) {
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("form-section");
    if (!hero) return;

    const update = () => {
      setScrolledPastHero(hero.getBoundingClientRect().bottom <= 0);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 md:px-10 py-4 transition-colors duration-300 ${
        scrolledPastHero ? "bg-white shadow-sm" : "bg-transparent"
      }`}
    >
      <BrandIdentity />
    </header>
  );
}

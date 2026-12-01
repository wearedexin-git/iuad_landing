import { useEffect, useState } from "react";

export function BackToTopBTN() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      const headerEl = document.getElementById("page-header");
      if (!headerEl) {
        setIsVisible(window.scrollY > 0);
        return;
      }

      setIsVisible(headerEl.getBoundingClientRect().bottom <= 0);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, []);

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      aria-label="Torna in cima"
      onClick={handleClick}
      className={`fixed right-5 bottom-5 md:right-8 md:bottom-8 z-[60] flex h-12 w-12 md:h-14 md:w-14 items-center justify-center rounded-full bg-white text-[#201f1f] shadow-[0_12px_32px_rgba(0,0,0,0.18)] transition-all duration-200 hover:scale-[1.03] hover:bg-[#201f1f] hover:text-white active:scale-[0.98] ${
        isVisible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
        className="rotate-90"
        aria-hidden="true"
      >
        <path
          d="M15.5 5L8.5 12L15.5 19"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

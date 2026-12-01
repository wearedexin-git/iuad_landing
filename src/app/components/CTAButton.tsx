interface CTAButtonProps {
  text?: string;
  onClick?: () => void;
  href?: string;
  download?: string;
  className?: string;
  variant?: "primary" | "dark";
}

const buttonClassName = (className: string) =>
  `bg-landing-primary cursor-pointer inline-flex items-center justify-center px-6 py-3.5 md:px-8 md:py-5 rounded-full transition-opacity hover:opacity-90 active:scale-[0.98] ${className}`;

const labelClassName =
  "font-tiempos text-lg md:text-[26px] text-white whitespace-nowrap leading-none";

export function CTAButton({
  text = "Richiedi informazioni",
  onClick,
  href,
  download,
  className = "",
  variant: _variant = "primary",
}: CTAButtonProps) {
  if (href) {
    return (
      <a
        href={href}
        download={download}
        className={buttonClassName(className)}
      >
        <span className={labelClassName}>{text}</span>
      </a>
    );
  }

  return (
    <button onClick={onClick} className={buttonClassName(className)}>
      <span className={labelClassName}>{text}</span>
    </button>
  );
}

import { BrandIdentity } from "./BrandIdentity";
import { AnchorLinks } from "./AnchorLinks";

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50 flex items-center justify-between px-5 md:px-10 py-4 bg-transparent h-[92px] md:h-[118px]">
      <BrandIdentity />
      <div className="hidden lg:block absolute left-1/2 -translate-x-1/2">
        <AnchorLinks variant="header" />
      </div>
    </header>
  );
}

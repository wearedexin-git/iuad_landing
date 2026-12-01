import type { ReactNode } from "react";
import openDayConfig from "../config/openday-config.json";
import { CTAButton } from "./CTAButton";
import { ControllerIcon } from "./ControllerIcon";
import { EyeIcon } from "./EyeIcon";
import { FashionIcon } from "./FashionIcon";
import { LampIcon } from "./LampIcon";
import { RegiaIcon } from "./RegiaIcon";

type Course = {
  id: string;
  nomeCorso: string;
  nomeEduarth: string;
  dipartimento: string;
  sedi: string[];
};

const COURSES = (openDayConfig.courses as Course[]).filter((course) =>
  Boolean(course.id && course.nomeCorso && course.nomeEduarth && course.dipartimento),
);

type DepartmentKey =
  | "comunicazione"
  | "interni"
  | "game"
  | "cinema"
  | "moda"
  | "default";

type DepartmentStyle = {
  color: string;
  icon: (className: string) => ReactNode;
};

const DEPARTMENT_STYLES: Record<DepartmentKey, DepartmentStyle> = {
  comunicazione: {
    color: "#C26934",
    icon: (className) => <EyeIcon variant="small" className={className} />,
  },
  interni: {
    color: "#3E5146",
    icon: (className) => <LampIcon variant="small" className={className} />,
  },
  game: {
    color: "#8F8A2A",
    icon: (className) => <ControllerIcon variant="small" className={className} />,
  },
  cinema: {
    color: "#76211E",
    icon: (className) => <RegiaIcon className={className} />,
  },
  moda: {
    color: "#7E99B1",
    icon: (className) => <FashionIcon className={className} />,
  },
  default: {
    color: "#201F1F",
    icon: (className) => <EyeIcon variant="small" className={className} />,
  },
};

function resolveDepartmentKey(course: Course): DepartmentKey {
  const dept = course.dipartimento.trim().toLowerCase();

  if (dept.includes("cinema") || dept.includes("audiovisiv") || dept.includes("regia")) {
    return "cinema";
  }
  if (dept.includes("comunicazione")) {
    return "comunicazione";
  }
  if (dept.includes("intern") || dept.includes("architettura")) {
    return "interni";
  }
  if (dept.includes("moda") || dept.includes("fashion")) {
    return "moda";
  }
  if (dept.includes("game")) {
    return "game";
  }

  const id = course.id.toLowerCase();
  if (id.includes("game")) return "game";
  if (id.includes("fashion") || id.includes("moda")) return "moda";
  if (id.includes("interior") || id.includes("interni")) return "interni";
  if (id.includes("comunicazione") || id.includes("communication")) return "comunicazione";
  if (id.includes("cinema") || id.includes("regia") || id.includes("audiovisiv")) {
    return "cinema";
  }

  return "default";
}

function CourseCard({ course }: { course: Course }) {
  const department = DEPARTMENT_STYLES[resolveDepartmentKey(course)];

  return (
    <article className="bg-white rounded-2xl p-5 md:p-6 flex flex-col gap-3 md:gap-4 min-h-[148px]">
      <div className="w-11 h-11 md:w-12 md:h-12 shrink-0">
        {department.icon("w-full h-full")}
      </div>
      <h3
        className="font-tiempos font-bold text-[28px] leading-[1.2]"
        style={{ color: department.color }}
      >
        {course.nomeCorso}
      </h3>
    </article>
  );
}

export function CorsiList({ onBookClick }: { onBookClick: () => void }) {
  return (
    <section className="relative bg-landing-secondary py-16 md:py-24 px-5 md:px-10 overflow-hidden">
      <div className="max-w-[1200px] mx-auto flex flex-col items-center gap-10 md:gap-14">
        <div className="flex flex-col items-center gap-4 md:gap-6 text-center max-w-[900px]">
          <h2 className="font-tiempos font-bold text-[36px] md:text-[52px] lg:text-[64px] text-landing-primary leading-[1.1]">
            Scegli la tua Strada
          </h2>
          <p className="font-sarabun font-normal text-[18px] md:text-[22px] lg:text-[26px] text-landing-primary leading-[1.4]">
            Esplora i corsi triennali e trova il percorso perfetto per trasformare la
            tua passione in professione.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 w-full">
          {COURSES.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>

        <CTAButton text="Richiedi informazioni" onClick={onBookClick} />
      </div>
    </section>
  );
}

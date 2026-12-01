import openDayConfig from "./openday-config.json";

export const DATE_TO_DEFINE = "Da definire";

export type CampusConfig = {
  id: string;
  label: string;
  apiValue: string;
  address?: string;
  mode?: "onsite" | "online";
  is_orientamento?: boolean;
  sessions?: Array<{
    id: string;
    apiDateTime: string;
    label?: string;
  }>;
};

/** Flag globale: Orientamento per tutte le sedi */
export const IS_ORIENTAMENTO_GLOBAL = openDayConfig.is_orientamento === true;

/** Alias legacy: true solo in Orientamento generico (globale) */
export const IS_ORIENTAMENTO = IS_ORIENTAMENTO_GLOBAL;

export function isCampusOrientamento(
  campus: Pick<CampusConfig, "is_orientamento"> | null | undefined,
): boolean {
  return IS_ORIENTAMENTO_GLOBAL || campus?.is_orientamento === true;
}

export function campusNeedsDateField(
  campus: Pick<CampusConfig, "is_orientamento" | "sessions"> | null | undefined,
): boolean {
  if (!campus || isCampusOrientamento(campus)) return false;
  return Array.isArray(campus.sessions) && campus.sessions.length > 0;
}

/** Solo Orientamento generico nasconde il campo Data */
export const HIDE_DATE_FIELD = IS_ORIENTAMENTO_GLOBAL;

export function getApiOrigin(forOrientamento: boolean): string[] {
  const origin = openDayConfig.origin ?? ["website", "landing", "openday"];

  if (!forOrientamento) {
    return origin;
  }

  return origin.map((item) => (item === "openday" ? "orientamento" : item));
}

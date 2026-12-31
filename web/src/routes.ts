export type RouteId =
  | "home"
  | "bot"
  | "games"
  | "anime"
  | "manga"
  | "host"
  | "dashboard"
  | "commands"
  | "group"
  | "complaints"
  | "developer"
  | "channel"
  | "customize"
  | "devConsole"
  | "license"
  | "mangaDownload";

export const ROUTES: { id: RouteId; path: string; label: string; group: "eco" | "bot" | "more" }[] = [
  { id: "home", path: "/", label: "الرئيسية", group: "eco" },
  { id: "bot", path: "/bot", label: "بوت واتساب", group: "eco" },
  { id: "games", path: "/games", label: "الألعاب", group: "eco" },
  { id: "anime", path: "/anime", label: "MUSASHI ANIME", group: "eco" },
  { id: "manga", path: "/manga", label: "المانجا", group: "eco" },
  { id: "host", path: "/host", label: "الاستضافة", group: "eco" },
  { id: "dashboard", path: "/dashboard", label: "لوحة التحكم", group: "bot" },
  { id: "commands", path: "/commands", label: "الأوامر", group: "bot" },
  { id: "group", path: "/chat", label: "الشات الجماعي", group: "bot" },
  { id: "complaints", path: "/complaints", label: "الشكاوى", group: "bot" },
  { id: "developer", path: "/developer", label: "محادثة المطور", group: "bot" },
  { id: "channel", path: "/channel", label: "قناة البوت", group: "bot" },
  { id: "customize", path: "/customize", label: "تخصيص الموقع", group: "more" },
  { id: "devConsole", path: "/dev", label: "لوحة المطور", group: "more" },
  { id: "license", path: "/license", label: "الترخيص", group: "more" },
];

const BY_PATH = new Map(ROUTES.map((r) => [r.path, r.id]));
const BY_ID = new Map(ROUTES.map((r) => [r.id, r.path]));

export function pathFor(id: string): string {
  if (id === "mangaDownload") return "/manga";
  return BY_ID.get(id as RouteId) || "/";
}

export function routeFromLocation(loc: Location = window.location): RouteId {
  const hash = loc.hash.replace(/^#/, "");
  const raw = hash.startsWith("/") ? hash : loc.pathname;
  const clean = (raw.replace(/\/+$/, "") || "/") as string;
  if (clean === "/install") return "bot";
  if (clean === "/clanwars") return "games";
  if (clean === "/manga/download") return "mangaDownload";
  return BY_PATH.get(clean) || "home";
}

export function go(path: string) {
  const next = path.startsWith("/") ? path : pathFor(path);
  if (window.location.protocol === "file:") {
    window.location.hash = next;
    return;
  }
  if (window.location.pathname !== next) window.history.pushState({}, "", next);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

import { logicalAppPath, readConfiguredBase, withBasePath } from "./basepath.js";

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
  | "mangaDownload"
  | "missing";

export const ROUTES: { id: RouteId; path: string; label: string; group: "eco" | "bot" | "more" }[] = [
  { id: "home", path: "/", label: "الرئيسية", group: "eco" },
  { id: "bot", path: "/bot", label: "بوت واتساب", group: "eco" },
  { id: "games", path: "/games", label: "الألعاب", group: "eco" },
  { id: "anime", path: "/anime", label: "أنمي موساشي", group: "eco" },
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
  if (id === "missing") return "/";
  return BY_ID.get(id as RouteId) || "/";
}

export function hrefFor(path: string): string {
  const logical = path.startsWith("/") ? path : pathFor(path);
  return withBasePath(logical);
}

export function routeFromLocation(loc: Location = window.location): RouteId {
  const hash = loc.hash.replace(/^#/, "");
  const raw = hash.startsWith("/") ? hash : loc.pathname;
  const configured = hash.startsWith("/") ? "" : readConfiguredBase();
  const clean = logicalAppPath(raw, configured);
  if (clean === "/install") return "bot";
  if (clean === "/clanwars") return "games";
  if (clean === "/manga/download") return "mangaDownload";
  if (BY_PATH.get(clean)) return BY_PATH.get(clean)!;
  if (clean === "/") return "home";
  return "missing";
}

export function go(path: string) {
  const logical = path.startsWith("/") ? path : pathFor(path);
  const next = withBasePath(logical);
  if (window.location.protocol === "file:") {
    window.location.hash = logical;
    return;
  }
  const current = (window.location.pathname.replace(/\/+$/, "") || "/");
  const target = (next.replace(/\/+$/, "") || "/");
  if (current !== target) window.history.pushState({}, "", next);
  window.dispatchEvent(new PopStateEvent("popstate"));
  const shell = document.querySelector<HTMLElement>(".mu-shell");
  if (shell && window.matchMedia("(max-width: 860px)").matches) shell.scrollTo({ top: 0, behavior: "smooth" });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

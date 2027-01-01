/** مسارات التطبيق المعروفة. تُستخدم لكشف بادئة الاستضافة مثل /panel أو /dashboard/bot. */
export const APP_ROUTE_PATHS = [
  "/",
  "/install",
  "/clanwars",
  "/bot",
  "/games",
  "/anime",
  "/manga",
  "/manga/download",
  "/host",
  "/dashboard",
  "/commands",
  "/chat",
  "/complaints",
  "/developer",
  "/channel",
  "/customize",
  "/dev",
  "/license",
];

const PREFIX_RE = /^\/[A-Za-z0-9/_-]+$/;

export function cleanPath(pathname = "/") {
  const raw = String(pathname || "/").split("?")[0].split("#")[0];
  const trimmed = raw.replace(/\/+$/, "");
  return trimmed || "/";
}

export function isAppRoutePath(pathname) {
  return APP_ROUTE_PATHS.includes(cleanPath(pathname));
}

const RESERVED_PREFIXES = ["/api", "/assets", "/images"];

function isReservedPath(clean) {
  return RESERVED_PREFIXES.some((prefix) => clean === prefix || clean.startsWith(`${prefix}/`));
}

export function detectBasePath(pathname = "/") {
  const clean = cleanPath(pathname);
  if (isAppRoutePath(clean) || isReservedPath(clean)) return "";
  const suffixes = APP_ROUTE_PATHS.filter((item) => item !== "/").sort((a, b) => b.length - a.length);
  for (const route of suffixes) {
    if (clean.endsWith(route)) {
      const prefix = clean.slice(0, clean.length - route.length).replace(/\/+$/, "");
      if (prefix && prefix !== "/" && PREFIX_RE.test(prefix) && !isReservedPath(prefix) && !isAppRoutePath(prefix)) {
        return prefix;
      }
      if (prefix && isAppRoutePath(prefix)) return prefix;
    }
  }
  if (/^\/[A-Za-z0-9_-]+$/.test(clean)) return clean;
  return "";
}

/** بادئة الأصول: لا تُعامل مسارات التطبيق مثل /dashboard كجذر استضافة. */
export function detectAssetBase(pathname = "/") {
  const base = detectBasePath(pathname);
  if (!base || isAppRoutePath(base)) return "";
  return base;
}

/** بادئة أصول لاستضافة بلا BASE_PATH: المقطع المجهول وحده ليس جذر استضافة. */
export function detectMountedAssetBase(pathname = "/") {
  const clean = cleanPath(pathname);
  const base = detectAssetBase(clean);
  if (!base || clean === base) return "";
  return base;
}

export function assetUrl(path, pathname = typeof location !== "undefined" ? location.pathname : "/") {
  const raw = String(path || "");
  if (!raw || raw.startsWith("data:") || raw.startsWith("blob:") || /^https?:/i.test(raw)) return raw;
  const clean = raw.replace(/^\.\//, "/");
  const rooted = clean.startsWith("/") ? clean : `/${clean}`;
  return `${activeBasePath(pathname)}${rooted}`;
}

export function stripBasePath(pathname, base = detectBasePath(pathname)) {
  const clean = cleanPath(pathname);
  if (!base) return clean;
  if (clean === base) return "/";
  if (clean.startsWith(`${base}/`)) return cleanPath(clean.slice(base.length));
  return clean;
}

export function withBasePath(path, base) {
  const logical = String(path || "/").startsWith("/") ? String(path || "/") : `/${path}`;
  const prefix = base === undefined
    ? activeBasePath(typeof location !== "undefined" ? location.pathname : "/")
    : base;
  if (!prefix) return logical === "" ? "/" : logical;
  if (logical === "/") return `${prefix}/`;
  return `${prefix}${logical}`;
}

export function apiUrl(path, base) {
  const raw = String(path || "");
  if (!raw.startsWith("/")) return raw;
  return withBasePath(raw, base);
}

/** @returns {string | null} */
export function readConfiguredBase() {
  if (typeof document === "undefined") return null;
  const meta = document.querySelector('meta[name="musashi-base"]');
  if (!meta) return null;
  const value = meta.getAttribute("content");
  if (value == null || value === "" || value === "auto") return null;
  if (value === "/") return "";
  return cleanBasePath(value);
}

/**
 * المسار المنطقي داخل التطبيق بعد إزالة بادئة الاستضافة ومسارات اللوحة المتداخلة.
 * @param {string} [pathname]
 * @param {string | null} [configured]
 */
export function logicalAppPath(pathname = "/", configured = null) {
  const clean = cleanPath(pathname);
  let base = "";
  if (configured === null) {
    base = detectBasePath(clean);
  } else if (configured) {
    base = configured;
  } else {
    const detected = detectBasePath(clean);
    base = isAppRoutePath(detected) ? detected : "";
  }
  let logical = stripBasePath(clean, base);
  if (!isAppRoutePath(logical)) {
    const nested = detectBasePath(logical);
    if (nested && isAppRoutePath(nested)) logical = stripBasePath(logical, nested);
  }
  return logical;
}

export function activeBasePath(pathname = typeof location !== "undefined" ? location.pathname : "/") {
  const configured = readConfiguredBase();
  if (configured !== null) return configured;
  return detectAssetBase(pathname);
}

export function cleanBasePath(value) {
  const raw = String(value || "").trim();
  if (!raw || raw === "/") return "";
  const withSlash = raw.startsWith("/") ? raw : `/${raw}`;
  const clean = cleanPath(withSlash);
  if (!PREFIX_RE.test(clean) || clean.includes("//")) return "";
  return clean;
}

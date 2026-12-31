/** روابط قصيرة نظيفة فقط — بلا توكن أو توقيع أو رقم هاتف. */

const PHONE_RE = /\+?\d[\d\s\-()]{7,}\d/;
const SECRET_RE = /(token|signature|sig|expires|auth|key|secret|password|session)=/i;

export function cleanShortPath(value, fallback) {
  const raw = String(value || fallback || "").trim();
  if (!raw.startsWith("/") || raw.startsWith("//")) return fallback;
  if (raw.includes("?") || raw.includes("#") || raw.includes("\\")) return fallback;
  if (!/^\/[a-z0-9/_-]{0,40}$/i.test(raw)) return fallback;
  return raw.replace(/\/+$/, "") || "/";
}

export function cleanPublicOrigin(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    if (url.username || url.password || url.search || url.hash) return "";
    if (url.pathname && url.pathname !== "/") return "";
    if (PHONE_RE.test(url.hostname) || SECRET_RE.test(raw)) return "";
    return url.origin;
  } catch {
    return "";
  }
}

export function cleanChannelUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return "";
    if (url.username || url.password || url.search || url.hash) return "";
    if (SECRET_RE.test(raw) || PHONE_RE.test(raw)) return "";
    const host = url.hostname.replace(/^www\./, "");
    if (host === "whatsapp.com" && /^\/channel\/[A-Za-z0-9]+$/.test(url.pathname)) {
      return `https://whatsapp.com${url.pathname}`;
    }
    if (host === "chat.whatsapp.com" && /^\/[A-Za-z0-9]+$/.test(url.pathname)) {
      return `https://chat.whatsapp.com${url.pathname}`;
    }
    return "";
  } catch {
    return "";
  }
}

export function publicHref(origin, path) {
  const cleanPath = cleanShortPath(path, "");
  if (!cleanPath) return "";
  return origin ? `${origin}${cleanPath}` : cleanPath;
}

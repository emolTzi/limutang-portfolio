/* i18n.js — 语言检测、IP/地区自动切换与本地持久化
   优先级：
   1. URL 查询参数 ?lang=en | ?lang=zh
   2. 用户手动切换记录 localStorage('moltoken.lang')
   3. IP 地理位置探测（大中华区 CN/HK/MO/TW → zh，其余国家/地区 → en；结果缓存 24h）
   4. 浏览器语言 navigator.language + 时区兜底（离线/超时立即可用） */

const LANG_KEY = 'moltoken.lang';
const GEO_KEY = 'moltoken.geo';
const GEO_TTL_MS = 24 * 60 * 60 * 1000;
const ZH_COUNTRIES = new Set(['CN', 'HK', 'MO', 'TW']);
const ZH_TIMEZONES = new Set([
  'Asia/Shanghai',
  'Asia/Chongqing',
  'Asia/Harbin',
  'Asia/Urumqi',
  'Asia/Hong_Kong',
  'Asia/Macau',
  'Asia/Taipei',
]);

export const normalizeLang = (val) => {
  if (!val) return null;
  const s = String(val).trim().toLowerCase();
  if (s === 'en' || s.startsWith('en-')) return 'en';
  if (s === 'zh' || s.startsWith('zh-')) return 'zh';
  return null;
};

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, val) {
  try {
    if (val == null) localStorage.removeItem(key);
    else localStorage.setItem(key, val);
  } catch {
    /* noop */
  }
}

export function getQueryLang() {
  try {
    const p = new URLSearchParams(location.search);
    return normalizeLang(p.get('lang'));
  } catch {
    return null;
  }
}

export function getSavedLang() {
  return normalizeLang(readStorage(LANG_KEY));
}

export function saveLang(lang) {
  const norm = normalizeLang(lang);
  if (norm) writeStorage(LANG_KEY, norm);
  return norm;
}

/** 同步兜底推断：不依赖网络，0ms 返回 'zh' 或 'en' */
export function guessLangSync() {
  const q = getQueryLang();
  if (q) return q;

  const saved = getSavedLang();
  if (saved) return saved;

  const cachedGeo = readCachedGeo();
  if (cachedGeo) return countryToLang(cachedGeo.country);

  const langs = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || ''];
  const primary = String(langs[0] || '').toLowerCase();
  if (primary) {
    return primary.startsWith('zh') ? 'zh' : 'en';
  }

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && !ZH_TIMEZONES.has(tz)) return 'en';
  } catch {
    /* noop */
  }
  return 'zh';
}

export function countryToLang(countryCode) {
  const code = String(countryCode || '').trim().toUpperCase();
  if (!code) return null;
  return ZH_COUNTRIES.has(code) ? 'zh' : 'en';
}

function readCachedGeo() {
  try {
    const raw = readStorage(GEO_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.country || !parsed.ts) return null;
    if (Date.now() - parsed.ts > GEO_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedGeo(country) {
  const code = String(country || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return;
  try {
    writeStorage(GEO_KEY, JSON.stringify({ country: code, ts: Date.now() }));
  } catch {
    /* noop */
  }
}

async function fetchWithTimeout(url, timeoutMs, parseFn) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
    if (!res.ok) return null;
    const code = await parseFn(res);
    return /^[A-Z]{2}$/.test(code || '') ? code : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** 通过公开 CORS IP 地理接口探测国家代码（带超时与多源回退） */
export async function detectCountryByIP(timeoutMs = 1100) {
  const cached = readCachedGeo();
  if (cached) return cached.country;

  const probes = [
    () => fetchWithTimeout('https://api.country.is/', timeoutMs, async (r) => {
      const d = await r.json();
      return String(d?.country || '').trim().toUpperCase();
    }),
    () => fetchWithTimeout('https://get.geojs.io/v1/ip/country.json', timeoutMs, async (r) => {
      const d = await r.json();
      return String(d?.country || '').trim().toUpperCase();
    }),
    () => fetchWithTimeout('https://ipapi.co/country/', timeoutMs, async (r) => {
      const t = await r.text();
      return t.trim().toUpperCase();
    }),
  ];

  for (const probe of probes) {
    const country = await probe();
    if (country) {
      writeCachedGeo(country);
      return country;
    }
  }
  return null;
}

/** 解析最终初始语言：若无手动覆盖或 URL 参数，则在超时窗口内等待 IP 地区探测 */
export async function resolveInitialLang({ timeoutMs = 1000 } = {}) {
  const q = getQueryLang();
  if (q) return { lang: q, source: 'query', country: null };

  const saved = getSavedLang();
  if (saved) return { lang: saved, source: 'storage', country: null };

  const cached = readCachedGeo();
  if (cached) {
    return {
      lang: countryToLang(cached.country) || guessLangSync(),
      source: 'geo-cache',
      country: cached.country,
    };
  }

  const country = await detectCountryByIP(timeoutMs);
  if (country) {
    return {
      lang: countryToLang(country) || guessLangSync(),
      source: 'ip',
      country,
    };
  }

  return { lang: guessLangSync(), source: 'browser', country: null };
}

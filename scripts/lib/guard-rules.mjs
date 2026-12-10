// Rules for the guard: what must never be published from this repo.
//
// Every rule works without any setup by the user. Company identity is derived
// automatically from the machine (git email domain, Windows AD domain) and can
// be extended with GUARD_PRIVATE_TERMS or a local .private-terms file.

const PUBLIC_EMAIL_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "outlook.com", "hotmail.com", "live.com", "msn.com",
  "yahoo.com", "yahoo.com.br", "icloud.com", "me.com", "mac.com", "proton.me",
  "protonmail.com", "pm.me", "aol.com", "gmx.com", "gmx.net", "gmx.de", "zoho.com",
  "yandex.com", "yandex.ru", "mail.com", "hey.com", "fastmail.com", "tutanota.com",
  "uol.com.br", "bol.com.br", "terra.com.br", "ig.com.br", "qq.com", "163.com",
  "users.noreply.github.com", "noreply.github.com",
]);

// Emails that are fine to publish: documentation placeholders and no-reply addresses.
const SAFE_EMAIL_RE = /@(example\.(com|org|net)|[a-z0-9-]+\.example|users\.noreply\.github\.com)$|^(no-?reply|noreply)@/i;

// Second-level public suffixes, so "bank.com.br" yields "bank", not "com".
const TWO_LEVEL_SUFFIXES = new Set([
  "com.br", "net.br", "org.br", "gov.br", "edu.br", "co.uk", "org.uk", "ac.uk", "gov.uk",
  "com.au", "net.au", "org.au", "co.jp", "ne.jp", "or.jp", "com.mx", "com.ar", "com.co",
  "co.in", "co.za", "com.cn", "com.tr", "co.nz", "com.sg", "com.pt", "co.kr",
]);

const INTERNAL_TLDS = new Set(["local", "internal", "corp", "lan", "intranet", "intra", "localdomain", "home", "priv"]);

// Services whose links are private by default. Public pages of the same
// services (Figma Community, published Notion sites) are allowed.
const PRIVATE_SERVICES = [
  ["Figma file", /(^|\.)figma\.com$/, /^\/(design|file|proto|board|slides|make|deck)\//],
  ["Penpot file", /(^|\.)penpot\.app$/, /.*/, (url) => /#\/(workspace|view)/.test(url)],
  ["Sketch document", /(^|\.)sketch\.com$/, /^\/s\//],
  ["Framer project", /(^|\.)framer\.com$/, /^\/projects\//],
  ["Zeplin project", /(^|\.)zeplin\.io$/, /^\/(project|styleguide)/],
  ["SharePoint page", /\.sharepoint\.com$/, /.*/],
  ["Atlassian workspace", /\.atlassian\.net$/, /.*/],
  ["Slack workspace", /(^|\.)slack\.com$/, /^\/archives\//],
  ["Slack workspace", /^[a-z0-9-]+\.slack\.com$/, /.*/, (url) => !/^https?:\/\/(www|api|app)\.slack\.com/.test(url)],
  ["Google Doc", /^docs\.google\.com$/, /^\/(document|spreadsheets|presentation|forms)\/d\//],
  ["Google Drive file", /^drive\.google\.com$/, /^\/(file|drive)\//],
  ["Notion workspace", /^(www\.)?notion\.so$/, /^\/[^/]+/],
  ["Microsoft Teams", /^teams\.microsoft\.com$/, /.*/],
  ["Miro board", /(^|\.)miro\.com$/, /^\/app\/board\//],
  ["Airtable base", /(^|\.)airtable\.com$/, /^\/app[A-Za-z0-9]/],
  ["Azure DevOps", /^dev\.azure\.com$/, /.*/],
  ["Loom video", /(^|\.)loom\.com$/, /^\/share\//],
  ["Linear workspace", /^linear\.app$/, /^\/[^/]+\/(issue|project|team)\//],
  ["Asana task", /^app\.asana\.com$/, /.*/],
  ["Trello board", /^trello\.com$/, /^\/(b|c)\//],
  ["Dropbox share", /(^|\.)dropbox\.com$/, /^\/(s|scl|sh)\//],
  ["Box share", /(^|\.)box\.com$/, /^\/(s|file|folder)\//],
];

const SECRET_PATTERNS = [
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["GitHub token", /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{40,}\b/],
  ["Figma token", /\bfigd_[A-Za-z0-9_-]{20,}\b/],
  ["Anthropic key", /\bsk-ant-[A-Za-z0-9_-]{20,}\b/],
  ["OpenAI key", /\bsk-(proj-)?[A-Za-z0-9_-]{32,}\b/],
  ["Slack token", /\bxox[abposr]-[A-Za-z0-9-]{10,}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["Stripe key", /\b(sk|rk)_live_[A-Za-z0-9]{20,}\b/],
  ["npm token", /\bnpm_[A-Za-z0-9]{36}\b/],
  ["Private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["JSON Web Token", /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/],
  ["Password in text", /\b(password|passwd|senha|pwd)\s*[:=]\s*["']?[^\s"'<>]{6,}/i],
];

export const MEDIA_EXT = /\.(png|jpe?g|gif|webp|heic|bmp|tiff?|fig|sketch|xd|psd|ai|pdf|mp4|mov|webm|avi|key|pptx?|docx?|xlsx?)$/i;
export const MAX_FILE_BYTES = 1_000_000;

export const RULES = {
  secret: "Credentials must never be published. Remove it and rotate the credential: once pushed, treat it as leaked.",
  "private-link": "Links to files in workspace tools are private by default and point to company work. Remove the link or move it to your design context pack.",
  "internal-url": "Internal hosts and addresses reveal company infrastructure. Remove the link or move it to your design context pack.",
  "personal-data": "Personal data (emails, documents, card numbers) must not be published. Replace it with a placeholder such as name@example.com.",
  "company-term": "This names your company (detected from your machine or your private terms). Skills must stay generic: move company content to your design context pack.",
  "media-file": "Images, videos and design files can leak unreleased work. If it is safe (for example an illustration you made), add it to guard.allow.json with a reason.",
  "large-file": "Files over 1 MB do not belong in a skills repo. Link to the source instead.",
};

// ---------------------------------------------------------------------------
// Company identity

export function labelFromDomain(domain) {
  const parts = domain.toLowerCase().replace(/\.$/, "").split(".").filter(Boolean);
  if (parts.length < 2) return parts[0] ?? null;
  const lastTwo = parts.slice(-2).join(".");
  const label = TWO_LEVEL_SUFFIXES.has(lastTwo) && parts.length >= 3 ? parts.at(-3) : parts.at(-2);
  return label;
}

/**
 * Builds the list of company terms without asking the user for anything.
 * @param {{emails?: string[], adDomain?: string, extraTerms?: string[]}} sources
 */
export function deriveCompanyTerms({ emails = [], adDomain = "", extraTerms = [] } = {}) {
  const terms = new Set();
  for (const email of emails) {
    if (/^(no-?reply|noreply|donotreply|do-not-reply)@/i.test(email.trim())) continue; // service addresses, not an employer
    const domain = email.split("@")[1]?.trim().toLowerCase();
    if (!domain || PUBLIC_EMAIL_DOMAINS.has(domain) || /\.example$|^example\./.test(domain)) continue;
    terms.add(domain);
    const label = labelFromDomain(domain);
    if (label && label.length >= 3) terms.add(label);
  }
  if (adDomain) {
    for (const part of adDomain.toLowerCase().split(".")) {
      if (part.length >= 3 && !INTERNAL_TLDS.has(part) && !["com", "net", "org", "corp", "ad", "domain"].includes(part)) terms.add(part);
    }
  }
  for (const term of extraTerms) {
    const clean = term.trim().toLowerCase();
    if (clean && !clean.startsWith("#")) terms.add(clean);
  }
  return [...terms];
}

// ---------------------------------------------------------------------------
// Checks

function isPrivateIp(host) {
  const m = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

function checkUrl(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase();
  if (host === "localhost" || host === "127.0.0.1") return null;
  const tld = host.split(".").at(-1);
  if (INTERNAL_TLDS.has(tld) || /(^|\.)(intranet|intra)(\.|$)/.test(host) || isPrivateIp(host) || !host.includes(".")) {
    return ["internal-url", `internal address (${host})`];
  }
  for (const [label, hostRe, pathRe, extra] of PRIVATE_SERVICES) {
    if (hostRe.test(host) && pathRe.test(parsed.pathname) && (!extra || extra(url))) {
      return ["private-link", `link to a ${label}`];
    }
  }
  return null;
}

function cpfValid(digits) {
  if (/^(\d)\1{10}$/.test(digits)) return false;
  const calc = (len) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(digits[i]) * (len + 1 - i);
    const r = (sum * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return calc(9) === Number(digits[9]) && calc(10) === Number(digits[10]);
}

function cnpjValid(digits) {
  if (/^(\d)\1{13}$/.test(digits)) return false;
  const calc = (len) => {
    const weights = len === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const sum = weights.reduce((acc, w, i) => acc + Number(digits[i]) * w, 0);
    const r = sum % 11;
    return r < 2 ? 0 : 11 - r;
  };
  return calc(12) === Number(digits[12]) && calc(13) === Number(digits[13]);
}

function luhnValid(digits) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

export function mask(value) {
  const s = String(value);
  if (s.length <= 6) return `${s[0] ?? ""}${"*".repeat(Math.max(s.length - 1, 0))}`;
  return `${s.slice(0, 4)}${"*".repeat(Math.min(s.length - 4, 12))}`;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Scans one line of text. Returns findings: { rule, detail, match }.
 * @param {string} line
 * @param {{companyTerms?: string[]}} context
 */
export function scanLine(line, { companyTerms = [] } = {}) {
  const findings = [];

  for (const [label, re] of SECRET_PATTERNS) {
    const m = line.match(re);
    if (m) findings.push({ rule: "secret", detail: `looks like a ${label}`, match: m[0] });
  }

  for (const [url] of line.matchAll(/https?:\/\/[^\s)<>\]"'`|]+/g)) {
    const hit = checkUrl(url.replace(/[.,;:!?]+$/, ""));
    if (hit) findings.push({ rule: hit[0], detail: hit[1], match: url });
  }
  for (const [ip] of line.matchAll(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g)) {
    if (isPrivateIp(ip) && !line.includes(`://${ip}`)) findings.push({ rule: "internal-url", detail: `private IP address (${ip})`, match: ip });
  }

  for (const [email] of line.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)) {
    if (!SAFE_EMAIL_RE.test(email)) findings.push({ rule: "personal-data", detail: "email address", match: email });
  }
  for (const [cpf] of line.matchAll(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g)) {
    if (cpfValid(cpf.replace(/\D/g, ""))) findings.push({ rule: "personal-data", detail: "CPF number", match: cpf });
  }
  for (const [cnpj] of line.matchAll(/\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g)) {
    if (cnpjValid(cnpj.replace(/\D/g, ""))) findings.push({ rule: "personal-data", detail: "CNPJ number", match: cnpj });
  }
  for (const [card] of line.matchAll(/\b(?:\d[ -]?){13,19}\b/g)) {
    const digits = card.replace(/\D/g, "");
    if (digits.length >= 13 && digits.length <= 19 && /^[3-6]/.test(digits) && luhnValid(digits)) {
      findings.push({ rule: "personal-data", detail: "payment card number", match: card.trim() });
    }
  }

  const lower = line.toLowerCase();
  for (const term of companyTerms) {
    const re = new RegExp(`(^|[^a-z0-9])${escapeRe(term)}([^a-z0-9]|$)`, "i");
    if (re.test(lower)) findings.push({ rule: "company-term", detail: `company term "${term}"`, match: term });
  }

  return findings;
}

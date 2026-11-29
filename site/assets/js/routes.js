/**
 * Explicit allowlist of genuine human-authored Evergreen routes.
 * Buddy will only ever suggest destinations from this frozen list.
 */
export const VALID_ROUTES = Object.freeze([
  Object.freeze({
    path: '/',
    slug: 'home',
    label: 'Evergreen Home',
    description: 'Return to the main Evergreen homepage.',
    aliases: Object.freeze(['home', 'index', 'main', 'start']),
  }),
  Object.freeze({
    path: '/about/',
    slug: 'about',
    label: 'About Evergreen',
    description: 'Learn about Evergreen and its original human-authored archive.',
    aliases: Object.freeze(['about', 'company', 'team', 'story', 'mission']),
  }),
  Object.freeze({
    path: '/pricing/',
    slug: 'pricing',
    label: 'Pricing',
    description: 'Compare genuine Archive, Studio, and Library plans.',
    aliases: Object.freeze(['pricing', 'price', 'prices', 'plans', 'plan', 'cost', 'billing']),
  }),
  Object.freeze({
    path: '/contact/',
    slug: 'contact',
    label: 'Contact',
    description: 'Read Evergreen correspondence and office directory details.',
    aliases: Object.freeze(['contact', 'support', 'help', 'reach', 'email']),
  }),
]);

const MAX_DISPLAY_PATH_LENGTH = 120;

/**
 * Strip query string and fragment from a path string.
 * @param {string} rawPath
 * @returns {string}
 */
function stripQueryAndHash(rawPath) {
  if (typeof rawPath !== 'string' || !rawPath) return '/';
  const withoutHash = rawPath.split('#')[0];
  const withoutQuery = withoutHash.split('?')[0];
  return withoutQuery || '/';
}

/**
 * Safely decode a URL pathname without throwing on malformed percent sequences.
 * @param {string} value
 * @returns {string}
 */
function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * Format an untrusted URL pathname for safe plain-text display.
 * Excludes query strings and fragments, strips control characters,
 * survives malformed encoding, and caps length for mobile viewports.
 * @param {string} rawPathname
 * @returns {string}
 */
export function formatDisplayPath(rawPathname) {
  const pathOnly = stripQueryAndHash(rawPathname);
  const decoded = safeDecode(pathOnly).replace(/[\u0000-\u001f\u007f]/g, '');
  const normalized = decoded.startsWith('/') ? decoded : `/${decoded}`;

  if (normalized.length <= MAX_DISPLAY_PATH_LENGTH) {
    return normalized;
  }
  return `${normalized.slice(0, MAX_DISPLAY_PATH_LENGTH - 1)}…`;
}

/**
 * Optimal String Alignment (restricted Damerau-Levenshtein) edit distance.
 * Treats single-character insertions, deletions, substitutions, and adjacent
 * transpositions as edit distance 1.
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
export function editDistance(a, b) {
  const lenA = a.length;
  const lenB = b.length;
  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;

  const dp = Array.from({ length: lenA + 1 }, () => new Array(lenB + 1).fill(0));
  for (let i = 0; i <= lenA; i += 1) dp[i][0] = i;
  for (let j = 0; j <= lenB; j += 1) dp[0][j] = j;

  for (let i = 1; i <= lenA; i += 1) {
    for (let j = 1; j <= lenB; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );

      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        best = Math.min(best, dp[i - 2][j - 2] + 1);
      }

      dp[i][j] = best;
    }
  }

  return dp[lenA][lenB];
}

/**
 * Extract normalized lowercase segments from a raw pathname.
 * @param {string} rawPathname
 * @returns {string[]}
 */
function extractSegments(rawPathname) {
  const cleaned = safeDecode(stripQueryAndHash(rawPathname))
    .toLowerCase()
    .replace(/index\.html?$/i, '')
    .replace(/\.html?$/i, '')
    .replace(/\/+/g, '/')
    .replace(/^\/|\/$/g, '');

  if (!cleaned) return [];
  return cleaned.split('/').filter(Boolean);
}

/**
 * Conservatively suggest valid host routes for a missing pathname.
 * Returns at most 2 high-confidence matches; returns [] for unrelated,
 * malformed, single-character, or ambiguous paths.
 * @param {string} rawPathname
 * @returns {Array<{path: string, label: string, description: string, score: number}>}
 */
export function suggestRoutes(rawPathname) {
  const segments = extractSegments(rawPathname);
  if (segments.length === 0) return [];

  // Deep paths (3+ segments) require an exact final segment match to avoid
  // misleading guesses on arbitrary nested paths like /some/unknown/deep/path.
  const allowFuzzy = segments.length <= 2;
  const candidateTokens =
    segments.length === 1 ? [segments[0]] : [segments[segments.length - 1]];

  const scored = new Map();

  for (const token of candidateTokens) {
    if (token.length < 3) continue;

    for (const route of VALID_ROUTES) {
      let bestScore = 0;

      // Exact matches against slug or explicit aliases.
      if (token === route.slug || route.aliases.includes(token)) {
        bestScore = 1;
      } else if (allowFuzzy && route.path !== '/' && token.length >= 4) {
        // Only apply fuzzy matching to sub-routes (Home is always visibly linked
        // and short words like "some" are only 1 edit from "home").
        const targets = [route.slug, ...route.aliases.filter((alias) => alias.length >= 5)];
        for (const target of targets) {
          const dist = editDistance(token, target);
          const maxLen = Math.max(token.length, target.length);
          const similarity = 1 - dist / maxLen;
          if (dist <= 2 && similarity >= 0.68) {
            bestScore = Math.max(bestScore, similarity);
          }
        }
      }

      if (bestScore > 0) {
        const existing = scored.get(route.path);
        if (!existing || bestScore > existing.score) {
          scored.set(route.path, {
            path: route.path,
            label: route.label,
            description: route.description,
            score: bestScore,
          });
        }
      }
    }
  }

  const ranked = Array.from(scored.values()).sort((a, b) => b.score - a.score);
  if (ranked.length === 0) return [];

  // Reject weak ambiguous fuzzy matches where two destinations tie closely.
  if (
    ranked.length >= 2 &&
    ranked[0].score < 0.99 &&
    ranked[0].score - ranked[1].score < 0.05
  ) {
    return [];
  }

  return ranked.slice(0, 2);
}

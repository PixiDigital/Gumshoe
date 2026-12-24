/**
 * Known crawlers, by the name they send in their user agent. Used only to skip live streams,
 * never to hide a page. "bot" has to end a word and Cubot is excluded, because it is a phone brand.
 */
const CRAWLER = /(?<!cu)bot\b|crawler|spider|googleother|google-(?:inspectiontool|extended|cloudvertexbot)|mediapartners-google|slurp|meta-external|meta-webindexer|facebookexternalhit|seranking|semrush|ahrefs|bytespider/i;

export function isCrawler(userAgent: string | null): boolean {
  return userAgent !== null && CRAWLER.test(userAgent);
}

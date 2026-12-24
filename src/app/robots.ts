import type { MetadataRoute } from "next";

/**
 * Every page stays open to search engines. Only the live data behind the Terminal is off limits:
 * it holds nothing to index, and each open stream keeps a function and the RPC busy for minutes.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/terminal/" } };
}

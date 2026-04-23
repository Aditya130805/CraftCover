import type { MetadataRoute } from "next";
import { getSiteUrl } from "./metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const now = new Date();

  // Keep this intentionally small: only public, indexable routes.
  // If you later add blog/docs, expand here (or generate dynamically).
  const routes = ["/", "/login", "/signup"];

  return routes.map((path) => ({
    url: new URL(path, base).toString(),
    lastModified: now,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.6,
  }));
}


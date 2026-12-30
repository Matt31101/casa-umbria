import snapshot from "../data/site-data.json";
import type { SiteData } from "@/lib/data/public";

export const siteData = snapshot as unknown as SiteData;
export const siteBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/casa-umbria";
export const PAGES_SITE_URL = "https://matt31101.github.io/casa-umbria";
export const PAGES_REPO_URL = "https://github.com/Matt31101/casa-umbria";

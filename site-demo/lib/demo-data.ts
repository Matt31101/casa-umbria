import snapshot from "../data/site-data.json";
import type { SiteData } from "@/lib/data/public";

export const demoData = snapshot as unknown as SiteData;
export const demoBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/casa-umbria";

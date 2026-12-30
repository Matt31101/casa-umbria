import { HomeContent } from "@/components/home/HomeContent";
import { PAGES_SITE_URL, siteData } from "../lib/static-data";

export default function HomePage() {
  return <HomeContent data={siteData} siteUrl={PAGES_SITE_URL} />;
}

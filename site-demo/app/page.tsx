import { HomeContent } from "@/components/home/HomeContent";
import { demoData } from "../lib/demo-data";
import { DEMO_SITE_URL } from "../lib/demo-config";

export default function DemoHomePage() {
  return <HomeContent data={demoData} siteUrl={DEMO_SITE_URL} />;
}

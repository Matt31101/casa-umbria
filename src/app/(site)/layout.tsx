import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { getSiteData } from "@/lib/data/public";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings, periods } = await getSiteData();

  return (
    <div className="flex min-h-[100svh] flex-col">
      <Navbar settings={settings} />
      <div id="contenido" className="flex-1">
        {children}
      </div>
      <Footer settings={settings} periods={periods} />
    </div>
  );
}

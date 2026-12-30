import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import ClickSpark from "@/components/reactbits/ClickSpark/ClickSpark";
import { getSiteData } from "@/lib/data/public";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings, periods } = await getSiteData();

  return (
    <ClickSpark
      sparkColor={["#e2684d", "#ffb38a", "#efe7db"]}
      sparkSize={12}
      sparkRadius={28}
      sparkCount={10}
      sparkWidth={2}
      duration={520}
      easing="ease-out"
      shape="streak"
      randomness={0.35}
      gravity={140}
      glow={0.32}
      ring={false}
    >
      <SmoothScroll />
      <div className="flex min-h-[100svh] flex-col">
        <Navbar settings={settings} />
        <div id="contenido" className="flex-1">
          {children}
        </div>
        <Footer settings={settings} periods={periods} />
      </div>
    </ClickSpark>
  );
}

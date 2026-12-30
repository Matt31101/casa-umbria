// Loader propio para la exportación estática: next/image no antepone basePath
// a las rutas locales cuando se sirve desde un subdirectorio de GitHub Pages.
export default function staticImageLoader({ src }: { src: string; width: number; quality?: number }) {
  if (/^(https?:)?\/\//.test(src) || src.startsWith("data:") || src.startsWith("blob:")) {
    return src;
  }
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/casa-umbria";
  if (src.startsWith(`${basePath}/`)) return src;
  return `${basePath}${src.startsWith("/") ? "" : "/"}${src}`;
}

import { addCollection } from "@iconify/react";

type LocalIcon = { body: string; width: number; height: number };

export function registerLocalIcons() {
  const svgFiles = import.meta.glob<string>("../assets/image/svgs/*.svg", {
    query: "?raw",
    import: "default",
    eager: true,
  });

  const icons: Record<string, LocalIcon> = {};

  for (const path in svgFiles) {
    const name = path.split("/").pop()?.replace(".svg", "");
    if (!name) continue;

    const svg = svgFiles[path];

    // Prefer the viewBox, fall back to width/height attributes, then 24
    const viewBox = svg.match(
      /viewBox="[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)"/,
    );
    const width = Number(
      viewBox?.[1] ?? svg.match(/width="([\d.]+)"/)?.[1] ?? 24,
    );
    const height = Number(
      viewBox?.[2] ?? svg.match(/height="([\d.]+)"/)?.[1] ?? 24,
    );

    icons[name] = {
      // Iconify expects only the inner content, not the <svg> wrapper
      body: svg.replace(/<svg[^>]*>|<\/svg>/g, ""),
      width,
      height,
    };
  }

  addCollection({ prefix: "local", icons });
}

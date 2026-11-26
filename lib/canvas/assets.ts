import { MOTIF_IDS, motifDataUrl, type MotifId } from "@/lib/templates/motifs";

export type MotifImages = ReadonlyMap<MotifId, HTMLImageElement>;

export interface CanvasFonts {
  script: string;
  serif: string;
  sans: string;
  typewriter: string;
}

let motifPromise: Promise<MotifImages> | null = null;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load decoration image"));
    img.src = src;
  });
}

/** Loads every motif once (data: URLs, so this never touches the network). */
export function loadMotifImages(): Promise<MotifImages> {
  if (!motifPromise) {
    motifPromise = Promise.all(
      MOTIF_IDS.map(async (id) => [id, await loadImage(motifDataUrl(id))] as const),
    )
      .then((entries) => new Map(entries))
      .catch((err: unknown) => {
        motifPromise = null; // allow a retry after a transient failure
        throw err;
      });
  }
  return motifPromise;
}

const FALLBACK_FONTS: CanvasFonts = {
  script: "cursive",
  serif: "Georgia, serif",
  sans: "system-ui, sans-serif",
  typewriter: "'Courier New', monospace",
};

let fontsPromise: Promise<CanvasFonts> | null = null;

/**
 * next/font hashes family names, so read the real stacks from CSS variables
 * and wait for them to load; canvas text otherwise renders in a fallback font.
 */
export function loadCanvasFonts(): Promise<CanvasFonts> {
  if (typeof document === "undefined") return Promise.resolve(FALLBACK_FONTS);
  if (!fontsPromise) {
    fontsPromise = (async () => {
      const css = getComputedStyle(document.documentElement);
      const read = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
      const fonts: CanvasFonts = {
        script: read("--font-script", FALLBACK_FONTS.script),
        serif: read("--font-serif", FALLBACK_FONTS.serif),
        sans: read("--font-sans", FALLBACK_FONTS.sans),
        typewriter: read("--font-typewriter", FALLBACK_FONTS.typewriter),
      };
      try {
        await Promise.all([
          document.fonts.load(`64px ${fonts.script}`),
          document.fonts.load(`italic 600 64px ${fonts.serif}`),
          document.fonts.load(`600 64px ${fonts.serif}`),
          document.fonts.load(`700 64px ${fonts.sans}`),
          document.fonts.load(`600 64px ${fonts.sans}`),
          document.fonts.load(`64px ${fonts.typewriter}`),
        ]);
      } catch {
        // Fonts are decorative here; the fallback stack still renders legibly.
      }
      return fonts;
    })();
  }
  return fontsPromise;
}

export interface StripAssets {
  motifs: MotifImages;
  fonts: CanvasFonts;
}

export async function loadStripAssets(): Promise<StripAssets> {
  const [motifs, fonts] = await Promise.all([loadMotifImages(), loadCanvasFonts()]);
  return { motifs, fonts };
}

export type SymbolKind = "circle" | "triangle" | "diamond" | "square" | "star" | "area";

const SOCIAL_IDS = new Set(["biciestacionamientos", "centros_justicia", "motos", "pilares", "ut", "utopias"]);
const COMMUNITY_IDS = new Set(["acoso", "asaltos", "fraudes", "intento_asalto"]);

export function getSymbolKind(id: string): SymbolKind {
    if (id.endsWith("_2026")) return "diamond";
    if (id === "ageb" || id === "marginacion") return "area";
    if (SOCIAL_IDS.has(id)) return "circle";
    if (COMMUNITY_IDS.has(id)) return "star";
    return "triangle";
}

// Vértices (sobre una rejilla de 16 × 16 centrada en el origen) de los símbolos dibujados como polígonos.
export const POLYGON_SHAPES: Partial<Record<SymbolKind, number[][]>> = {
    triangle: [[0, -7], [7, 6], [-7, 6]],
    diamond: [[0, -8], [8, 0], [0, 8], [-8, 0]]
};

export function getSymbolSize(zoom: number, kind: SymbolKind): number {
    if (kind !== "area") {
        const size = zoom <= 15 ? 8 : zoom <= 17 ? 7 : 6;
        return size + (kind === "triangle" || kind === "diamond" ? 2 : kind === "star" ? 1 : 0);
    }
    if (zoom <= 11) return 4;
    if (zoom <= 13) return 6;
    if (zoom <= 15) return 8;
    return 10;
}

export function getSymbolPath(kind: SymbolKind): string {
    if (kind === "triangle") return "M8 1 L15 14 L1 14 Z";
    if (kind === "diamond") return "M8 1 L15 8 L8 15 L1 8 Z";
    if (kind === "square") return "M2 2 H14 V14 H2 Z";
    if (kind === "star") return "M8 1 L10.1 5.5 L15 6.2 L11.5 9.6 L12.4 14.7 L8 12.2 L3.6 14.7 L4.5 9.6 L1 6.2 L5.9 5.5 Z";
    if (kind === "area") return "M1 3 L6 1 L10 4 L15 2 V13 L10 15 L6 12 L1 14 Z";
    return "M8 1 A7 7 0 1 0 8 15 A7 7 0 1 0 8 1 Z";
}

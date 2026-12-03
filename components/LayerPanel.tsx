import { ChevronDown, PanelLeftClose, Search, X } from "lucide-react";
import { CRIME_YEAR_LIST, CRIME_YEARS, getCrimePeriod, getTemporalExplanation, type CrimeYear } from "@/lib/layer-presentation";
import { getSymbolKind } from "@/lib/map-symbols";
import LayerSymbol from "@/components/LayerSymbol";

type LayerConfig = { id: string; name: string; path: string };
type Subcategory = { id: string; name: string; layers: LayerConfig[] };
type YearGroup = { year: CrimeYear; label: string; subcategories: Subcategory[] };
type Category = { id: string; name: string; layers?: LayerConfig[]; subcategories?: Subcategory[]; years?: YearGroup[] };
type Props = {
    categories: Category[];
    query: string;
    onQuery: (value: string) => void;
    active: Record<string, boolean>;
    colors: Record<string, string>;
    pending: Record<string, boolean>;
    open: Record<string, boolean>;
    onToggleGroup: (id: string) => void;
    year: CrimeYear;
    onYear: (year: CrimeYear) => void;
    onToggleLayer: (layer: LayerConfig) => void;
    desktopOpen: boolean;
    mobileOpen: boolean;
    onClose: () => void;
};

export default function LayerPanel({ categories, query, onQuery, active, colors, pending, open, onToggleGroup, year, onYear, onToggleLayer, desktopOpen, mobileOpen, onClose }: Props) {
    const searching = query.trim().length > 0;
    const layerRow = (layer: LayerConfig) => (
        <label key={layer.id} className={`layer-row${active[layer.id] ? " is-active" : ""}`}>
            <input type="checkbox" checked={!!active[layer.id]} disabled={pending[layer.id]} onChange={() => onToggleLayer(layer)} />
            <LayerSymbol kind={getSymbolKind(layer.id)} color={colors[layer.id]} />
            <span className="layer-row-text">
                <span>{layer.name}</span>
                {getCrimePeriod(layer.id) && <span className="layer-period">{getCrimePeriod(layer.id)}</span>}
                {pending[layer.id] && <span className="layer-period" role="status">Cargando…</span>}
            </span>
        </label>
    );

    const subgroup = (sub: Subcategory) => {
        const subExpanded = searching || open[sub.id] !== false;
        return <div key={sub.id} className="layer-subgroup">
            <button type="button" className="layer-subgroup-button" aria-expanded={subExpanded} aria-controls={`group-${sub.id}`} onClick={() => onToggleGroup(sub.id)}><ChevronDown size={13} className={subExpanded ? "" : "is-collapsed"} aria-hidden="true" /><span>{sub.name}</span></button>
            {subExpanded && <div id={`group-${sub.id}`}>{sub.layers.map(layerRow)}</div>}
        </div>;
    };
    const activeIn = (group: YearGroup) => group.subcategories.flatMap(sub => sub.layers).filter(layer => active[layer.id]).length;

    return (
        <aside id="layer-panel" aria-label="Capas del mapa" className={`layer-panel${desktopOpen ? "" : " is-desktop-closed"}${mobileOpen ? " is-mobile-open" : ""}`}>
            <div className="layer-panel-heading">
                <div className="layer-panel-title"><h2>Capas</h2><button type="button" className="panel-icon-button" onClick={onClose} aria-label="Cerrar panel de capas"><PanelLeftClose size={19} /></button></div>
                <div className="layer-search">
                    <Search size={16} aria-hidden="true" />
                    <input id="layer-search" type="search" aria-label="Buscar capas" placeholder="Buscar capas..." value={query} onChange={event => onQuery(event.target.value)} />
                    {query && <button type="button" onClick={() => onQuery("")} aria-label="Limpiar búsqueda"><X size={16} /></button>}
                </div>
                <p className="layer-panel-hint">Selecciona las capas que quieres consultar.</p>
            </div>
            <div className="layer-panel-list">
                {categories.length === 0 && <p className="layer-empty" role="status">No se encontraron capas.</p>}
                {categories.map(category => {
                    const expanded = searching || !!open[category.id];
                    const count = [...(category.layers ?? []), ...(category.subcategories ?? []).flatMap(sub => sub.layers), ...(category.years ?? []).flatMap(group => group.subcategories.flatMap(sub => sub.layers))].filter(layer => active[layer.id]).length;
                    return (
                        <section key={category.id} className="layer-category">
                            <button type="button" className="layer-group-button" aria-expanded={expanded} aria-controls={`group-${category.id}`} onClick={() => onToggleGroup(category.id)}>
                                <ChevronDown size={15} className={expanded ? "" : "is-collapsed"} aria-hidden="true" />
                                <span>{category.name}</span>
                                {count > 0 && <span className="layer-active-count" aria-label={`${count} ${count === 1 ? "capa activa" : "capas activas"}`}>{count}</span>}
                            </button>
                            {expanded && <div id={`group-${category.id}`} className="layer-group-content">
                                {category.years && (() => {
                                    const groups = category.years;
                                    const shown = searching ? groups : groups.filter(group => group.year === year);
                                    return <>
                                        {!searching && <div className="layer-year">
                                            <label htmlFor="crime-year">Año de las capas</label>
                                            <select id="crime-year" value={year} onChange={event => onYear(event.target.value as CrimeYear)}>
                                                {CRIME_YEAR_LIST.map(value => {
                                                    const group = groups.find(item => item.year === value);
                                                    const n = group ? activeIn(group) : 0;
                                                    return <option key={value} value={value}>{CRIME_YEARS[value].label}{n > 0 ? ` · ${n} ${n === 1 ? "activa" : "activas"}` : ""}</option>;
                                                })}
                                            </select>
                                            <p className="layer-year-hint">Puedes activar capas de ambos años al mismo tiempo: 2025 se muestra con triángulos y 2026 con rombos.</p>
                                        </div>}
                                        {shown.map(group => <div key={group.year} className="layer-year-group">
                                            {searching && <p className="layer-year-title">{CRIME_YEARS[group.year].label}</p>}
                                            <details className="layer-period-note"><summary>Sobre los periodos {group.year}</summary><p>{getTemporalExplanation(group.year)}</p></details>
                                            {group.subcategories.map(subgroup)}
                                        </div>)}
                                    </>;
                                })()}
                                {category.layers?.map(layerRow)}
                                {category.subcategories?.map(subgroup)}
                            </div>}
                        </section>
                    );
                })}
            </div>
            <div className="layer-panel-footer">
                <div className="layer-symbol-key" aria-label="Simbología de las capas"><span><LayerSymbol kind="triangle" />Fiscalía 2025</span><span><LayerSymbol kind="diamond" />2026</span><span><LayerSymbol kind="star" />NURM</span><span><LayerSymbol kind="circle" />Servicios</span></div>
                <details className="layer-sources"><summary>Fuentes de información</summary><p>Fuentes: Fiscalía General de Justicia CDMX, Reportes de incidentes al mapa de Ni Una Repartidora Menos, INEGI, Portal de transparencia CDMX.</p></details>
            </div>
        </aside>
    );
}

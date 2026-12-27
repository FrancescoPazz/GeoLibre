import type { GeoLibreAppAPI } from "@geolibre/plugins";
import { configureHostPluginModule } from "./configure-plugin-module";
import { getSharedGeoid } from "./geoid";

type Rer3dTools = typeof import("@geolibre/plugins/rer-3d-tools");

interface PanelBinding {
  subscribe: (tools: Rer3dTools, listener: () => void) => unknown;
  isVisible: (tools: Rer3dTools) => boolean;
  open: (tools: Rer3dTools, app: GeoLibreAppAPI) => unknown;
  close: (tools: Rer3dTools, app: GeoLibreAppAPI) => unknown;
}

const PANELS = {
  measure3d: {
    subscribe: (tools, listener) => tools.subscribeMeasure3d(listener),
    isVisible: (tools) => tools.isMeasure3dPanelVisible(),
    open: (tools, app) => tools.openMeasure3dPanel(app),
    close: (tools, app) => tools.closeMeasure3dPanel(app),
  },
  playPath: {
    subscribe: (tools, listener) => tools.subscribePlayPath(listener),
    isVisible: (tools) => tools.isPlayPathPanelVisible(),
    open: (tools, app) => tools.openPlayPathPanel(app),
    close: (tools, app) => tools.closePlayPathPanel(app),
  },
  lineOfSight: {
    subscribe: (tools, listener) => tools.subscribeLineOfSight(listener),
    isVisible: (tools) => tools.isLineOfSightPanelVisible(),
    open: (tools, app) => tools.openLineOfSightPanel(app),
    close: (tools, app) => tools.closeLineOfSightPanel(app),
  },
  viewshedArea: {
    subscribe: (tools, listener) => tools.subscribeViewshedArea(listener),
    isVisible: (tools) => tools.isViewshedAreaPanelVisible(),
    open: (tools, app) => tools.openViewshedAreaPanel(app),
    close: (tools, app) => tools.closeViewshedAreaPanel(app),
  },
  globeClipping: {
    subscribe: (tools, listener) => tools.subscribeGlobeClipping(listener),
    isVisible: (tools) => tools.isGlobeClippingPanelVisible(),
    open: (tools, app) => tools.openGlobeClippingPanel(app),
    close: (tools, app) => tools.closeGlobeClippingPanel(app),
  },
  elevationBands: {
    subscribe: (tools, listener) => tools.subscribeElevationBands(listener),
    isVisible: (tools) => tools.isElevationBandsPanelVisible(),
    open: (tools, app) => tools.openElevationBandsPanel(app),
    close: (tools, app) => tools.closeElevationBandsPanel(app),
  },
} satisfies Record<string, PanelBinding>;

export type Rer3dPanelId = keyof typeof PANELS;

// The 3D tools load on first use (or when a project restores them). Until then
// every panel is closed, so the menus read visibility here without importing them.
let tools: Rer3dTools | undefined;
const listeners = new Set<() => void>();
const notify = (): void => {
  for (const listener of listeners) listener();
};

configureHostPluginModule("rer-3d-tools", {
  // The EGM96 grid the tools refer heights to mean sea level with. It is a
  // static asset fetched on first use, so this is a one-time hand-over.
  "host:geoid": ({ setMeasure3dGeoid, setElevationBandsGeoid }) => {
    const geoid = getSharedGeoid();
    setMeasure3dGeoid(geoid.heights);
    setElevationBandsGeoid(geoid);
  },
  "host:panel-visibility": (module) => {
    if (tools === module) return;
    tools = module;
    for (const panel of Object.values(PANELS)) panel.subscribe(module, notify);
    notify();
  },
});

export function subscribeRer3dPanels(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function isRer3dPanelVisible(id: Rer3dPanelId): boolean {
  return tools ? PANELS[id].isVisible(tools) : false;
}

/** Open or close one panel; call it once the plugin is loaded (`runPluginHelper`). */
export function toggleRer3dPanel(id: Rer3dPanelId, app: GeoLibreAppAPI): void {
  if (!tools) return;
  const panel = PANELS[id];
  if (panel.isVisible(tools)) panel.close(tools, app);
  else panel.open(tools, app);
}

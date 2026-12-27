import type { MapEngine } from "@geolibre/map";
import { lazy, Suspense, useSyncExternalStore, type ComponentType, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import {
  isCoordsConverterPanelVisible,
  subscribeCoordsConverterPanel,
} from "../../lib/coords-converter-panel";
import {
  isMicrozonationPanelVisible,
  subscribeMicrozonationPanel,
} from "../../lib/microzonation-panel";
import { isQueryPanelVisible, subscribeQueryPanel } from "../../lib/query-panel";
import {
  isRer3dPanelVisible,
  subscribeRer3dPanels,
  type Rer3dPanelId,
} from "../../lib/rer-3d-tools-panels";
import { SectionErrorBoundary } from "../common/error-boundaries";

/** Import a panel only once its store says it is open. */
function deferPanel<Props extends object>(
  subscribe: (listener: () => void) => () => void,
  isVisible: () => boolean,
  load: () => Promise<ComponentType<Props>>,
): ComponentType<Props> {
  const Loaded = lazy(async () => ({ default: await load() })) as unknown as ComponentType<Props>;
  return function DeferredPanel(props: Props) {
    const visible = useSyncExternalStore(subscribe, isVisible, isVisible);
    return visible ? (
      <Suspense fallback={null}>
        <Loaded {...props} />
      </Suspense>
    ) : null;
  };
}

const defer3dPanel = (id: Rer3dPanelId, load: () => Promise<ComponentType>) =>
  deferPanel(subscribeRer3dPanels, () => isRer3dPanelVisible(id), load);

const Measure3dPanel = defer3dPanel("measure3d", async () => {
  return (await import("./Measure3dPanel")).Measure3dPanel;
});
const PlayPathPanel = defer3dPanel("playPath", async () => {
  return (await import("./PlayPathPanel")).PlayPathPanel;
});
// The 3D Tools one (Cesium); `../layout/LineOfSightPanel` is the 2D map tool.
const LineOfSightPanel = defer3dPanel("lineOfSight", async () => {
  return (await import("./LineOfSightPanel")).LineOfSightPanel;
});
const ViewshedAreaPanel = defer3dPanel("viewshedArea", async () => {
  return (await import("./ViewshedAreaPanel")).ViewshedAreaPanel;
});
const GlobeClippingPanel = defer3dPanel("globeClipping", async () => {
  return (await import("./GlobeClippingPanel")).GlobeClippingPanel;
});
const ElevationBandsPanel = defer3dPanel("elevationBands", async () => {
  return (await import("./ElevationBandsPanel")).ElevationBandsPanel;
});

interface GeoportalPanelProps {
  mapControllerRef: RefObject<MapEngine | null>;
}

const CoordsConverterPanel = deferPanel<GeoportalPanelProps>(
  subscribeCoordsConverterPanel,
  isCoordsConverterPanelVisible,
  async () => (await import("./CoordsConverterPanel")).CoordsConverterPanel,
);
const QueryPanel = deferPanel<GeoportalPanelProps>(
  subscribeQueryPanel,
  isQueryPanelVisible,
  async () => (await import("./QueryPanel")).QueryPanel,
);
const MicrozonationPanel = deferPanel<GeoportalPanelProps>(
  subscribeMicrozonationPanel,
  isMicrozonationPanelVisible,
  async () => (await import("./MicrozonationPanel")).MicrozonationPanel,
);

/** The 3D tools' and the geoportal's floating panels, each behind its own error boundary. */
export function DeferredGeoportalPanels({ mapControllerRef }: GeoportalPanelProps) {
  const { t } = useTranslation();
  return (
    <>
      <SectionErrorBoundary
        label="3D measure panel"
        displayName={t("shell.section.measure3dPanel")}
      >
        <Measure3dPanel />
      </SectionErrorBoundary>
      <SectionErrorBoundary label="Play path panel" displayName={t("shell.section.playPathPanel")}>
        <PlayPathPanel />
      </SectionErrorBoundary>
      <SectionErrorBoundary
        label="Line of sight panel"
        displayName={t("shell.section.lineOfSightPanel")}
      >
        <LineOfSightPanel />
      </SectionErrorBoundary>
      <SectionErrorBoundary
        label="Viewshed area panel"
        displayName={t("shell.section.viewshedAreaPanel")}
      >
        <ViewshedAreaPanel />
      </SectionErrorBoundary>
      <SectionErrorBoundary
        label="Globe clipping panel"
        displayName={t("shell.section.globeClippingPanel")}
      >
        <GlobeClippingPanel />
      </SectionErrorBoundary>
      <SectionErrorBoundary
        label="Elevation bands panel"
        displayName={t("shell.section.elevationBandsPanel")}
      >
        <ElevationBandsPanel />
      </SectionErrorBoundary>
      <SectionErrorBoundary
        label="Coordinate converter panel"
        displayName={t("shell.section.coordsConverterPanel")}
      >
        <CoordsConverterPanel mapControllerRef={mapControllerRef} />
      </SectionErrorBoundary>
      <SectionErrorBoundary label="Query data panel" displayName={t("shell.section.queryPanel")}>
        <QueryPanel mapControllerRef={mapControllerRef} />
      </SectionErrorBoundary>
      <SectionErrorBoundary
        label="Microzonation panel"
        displayName={t("shell.section.microzonationPanel")}
      >
        <MicrozonationPanel mapControllerRef={mapControllerRef} />
      </SectionErrorBoundary>
    </>
  );
}

import type {
  CesiumWidgetControlLabels,
  IdentifyPopupExtras,
  MapDiagnosticEvent,
  MapEngine,
} from "@geolibre/map";
import { useEffect, useMemo, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { popupRankLabels } from "../../hooks/desktop-shell/useIdentifyAllLabels";
import { useCesiumIonToken, useCesiumTerrainAssetId } from "../../hooks/useCesiumIonToken";
import { ensureCesiumToolbarStylesLoaded } from "../../lib/lazy-plugin-styles";
import { CesiumTokenHint } from "./CesiumTokenHint";
import { DeferredCesiumCanvas as CesiumCanvas } from "./deferredCesiumCanvas";

export interface PrimaryCesiumCanvasProps {
  /**
   * The shared engine ref the rest of the app drives the map through. The globe
   * publishes its `CesiumEngine` into it exactly as `MapCanvas` publishes its
   * `MapController`, so menus, panels, and shortcuts act on whichever renderer
   * is live (issue #2260).
   */
  engineRef: RefObject<MapEngine | null>;
  /** Called once the engine is live, to re-arm anything keyed to map readiness. */
  onEngineReady: () => void;

  /** The identify popup's footer (coordinate, height, download), from the shell. */
  identifyPopupExtras?: IdentifyPopupExtras;
  /** Forwards a globe layer that failed to load to the Diagnostics panel. */
  onMapDiagnosticEvent?: (event: MapDiagnosticEvent) => void;
}

/**
 * The primary map area drawn by the CesiumJS globe (issue #2217).
 *
 * Mounted in place of `MapCanvas` when the project's `primaryRenderer` is
 * `"cesium"`. The globe reads the same store state the 2D map does — camera,
 * basemap, layers, groups, visibility, opacity — so switching engines changes
 * only what draws the project, never the project itself.
 *
 * It publishes a `CesiumEngine` into the shared engine ref rather than a
 * `MapController`, so camera work, terrain, and layer sync all reach the globe
 * through the same calls the 2D map answers. The MapLibre-only overlays
 * (context menu, legend, comments, story map, the ML panels) are still not
 * mounted beside it, and the menus gate those on `engine.capabilities` rather
 * than on the renderer's name.
 */
export function PrimaryCesiumCanvas({
  engineRef,
  onEngineReady,
  identifyPopupExtras,
  onMapDiagnosticEvent,
}: PrimaryCesiumCanvasProps) {
  const { t } = useTranslation();
  const ionToken = useCesiumIonToken();
  const terrainAssetId = useCesiumTerrainAssetId();
  useEffect(() => {
    void ensureCesiumToolbarStylesLoaded();
  }, []);
  // Cesium's toolbar widgets render outside React and hardcode English, so the
  // translated tooltips are handed to the canvas the way `MapController`'s
  // compass and terrain labels are pushed in. Memoized on the language rather
  // than rebuilt every render: the canvas re-pushes them whenever this object's
  // identity changes.
  const controlLabels = useMemo<CesiumWidgetControlLabels>(
    () => ({
      basemap: t("renderer.basemap"),
      imagery: t("renderer.imagery"),
      other: t("newProject.sectionOther"),
      terrain: t("toolbar.mapControl.terrain"),
      projectBasemap: t("renderer.projectBasemap"),
      home: t("renderer.resetView"),
      sceneMode3D: t("renderer.scene3D"),
      sceneMode2D: t("renderer.scene2D"),
      sceneModeColumbus: t("renderer.sceneColumbus"),
      fullscreenEnter: t("renderer.fullscreenEnter"),
      fullscreenExit: t("renderer.fullscreenExit"),
      fullscreenUnavailable: t("renderer.fullscreenUnavailable"),
    }),
    [t],
  );
  // The globe's Identify popup is plain DOM too, so the text under a ranked
  // field is handed in the same way. Memoized for the same reason.
  const rankLabels = useMemo(() => popupRankLabels(t), [t]);

  return (
    <div className="absolute inset-0" data-testid="primary-cesium">
      {/* Key on the token and terrain asset so changing either in Settings
          remounts the globe: `Cesium.Ion.defaultAccessToken` is applied once
          at viewer creation and the engine reads the terrain asset id once at
          mount, so without a remount a swapped value would never take effect.
          Mirrors the globe panes in MapGrid. */}
      <CesiumCanvas
        key={`${ionToken ?? ""}:${terrainAssetId ?? ""}`}
        ionToken={ionToken}
        terrainAssetId={terrainAssetId}
        engineRef={engineRef}
        onEngineReady={onEngineReady}
        controlLabels={controlLabels}
        popupCloseLabel={t("common.close")}
        identifyPopupExtras={identifyPopupExtras}
        popupRankLabels={rankLabels}
        onMapDiagnosticEvent={onMapDiagnosticEvent}
      />
      {ionToken ? null : <CesiumTokenHint />}
    </div>
  );
}

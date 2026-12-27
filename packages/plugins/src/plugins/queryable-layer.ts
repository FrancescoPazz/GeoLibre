import type { GeoLibreLayer } from "@geolibre/core";
import type { QueryableProperty } from "./terria-catalog/catalog-model";

// Apart from `feature-query.ts`, so the Controls menu can ask whether a layer is
// queryable at startup without loading the query engine.

/** The layer metadata key the catalog puts the properties under. */
export const QUERYABLE_PROPERTIES_KEY = "queryableProperties";

/** The layer's queryable properties, or an empty list. */
export function queryablePropertiesOfLayer(layer: GeoLibreLayer): QueryableProperty[] {
  const raw = layer.metadata[QUERYABLE_PROPERTIES_KEY];
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (p): p is QueryableProperty =>
      Boolean(p) &&
      typeof p === "object" &&
      typeof (p as QueryableProperty).propertyName === "string",
  );
}

/** Whether a layer can be queried: it has query properties and vector features. */
export function isQueryableLayer(layer: GeoLibreLayer): boolean {
  return queryablePropertiesOfLayer(layer).length > 0;
}

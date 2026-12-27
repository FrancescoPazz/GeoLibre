import { getRuntimeEnvironment } from "@geolibre/core";

// Apart from `microzonation.ts`, so the Controls menu can read the setting at
// startup without loading the service client.

export interface MicrozonationConfig {
  /** The WFS endpoint. */
  url: string;
  /** The projects layer (`typeName`), one feature per municipality's study state. */
  projectsLayerName: string;
  /** The documents layer, filtered by `id_stato_progetto`; absent means no documents. */
  documentsLayerName?: string;
  outputFormat?: string;
  /** A page listing the municipal emergency plans, linked from the panel. */
  plansUrl?: string;
}

function envValue(env: Record<string, string | undefined>, ...names: string[]): string | undefined {
  for (const name of names) {
    const value = env[`VITE_${name}`] ?? env[name];
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }
  return undefined;
}

/**
 * The deployment's microzonation service: `MICROZONATION_URL` plus the
 * projects layer as `MICROZONATION_PROJECTS_LAYER` — or `MICROZONATION_TYPENAME`,
 * the spelling of the old geoportal's config — with the optional documents
 * layer, output format and plans page. Undefined without an http(s) URL and
 * a projects layer.
 */
export function getMicrozonationConfig(
  env: Record<string, string | undefined> = getRuntimeEnvironment(),
): MicrozonationConfig | undefined {
  const url = envValue(env, "MICROZONATION_URL");
  const projectsLayerName = envValue(env, "MICROZONATION_PROJECTS_LAYER", "MICROZONATION_TYPENAME");
  if (!url || !/^https?:\/\//i.test(url) || !projectsLayerName) return undefined;
  const plansUrl = envValue(env, "MICROZONATION_PLANS_URL");
  return {
    url,
    projectsLayerName,
    documentsLayerName: envValue(env, "MICROZONATION_DOCUMENTS_LAYER"),
    outputFormat: envValue(env, "MICROZONATION_OUTPUT_FORMAT"),
    plansUrl: plansUrl && /^https?:\/\//i.test(plansUrl) ? plansUrl : undefined,
  };
}

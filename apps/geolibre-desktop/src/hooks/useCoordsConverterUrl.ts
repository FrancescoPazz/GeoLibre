import { getCoordsConverterUrl } from "@geolibre/core";
import { useEffect, useState } from "react";

/**
 * The deployment's coordinate conversion service, re-resolved on runtime
 * environment changes (`COORDS_CONVERTER_URL` at build time,
 * `VITE_COORDS_CONVERTER_URL` in Settings → Environment variables).
 */
export function useCoordsConverterUrl(): string | undefined {
  const [url, setUrl] = useState<string | undefined>(() => getCoordsConverterUrl());
  useEffect(() => {
    const refresh = () => setUrl(getCoordsConverterUrl());
    refresh();
    window.addEventListener("geolibre:runtime-env-change", refresh);
    return () => window.removeEventListener("geolibre:runtime-env-change", refresh);
  }, []);
  return url;
}

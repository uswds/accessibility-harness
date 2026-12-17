import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "tooltip",
  labelSelector: ".usa-tooltip__trigger",
});

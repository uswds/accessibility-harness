import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "layout-grid",
  labelSelector: "main p",
});

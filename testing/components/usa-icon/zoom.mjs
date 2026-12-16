import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "icon",
  labelSelector: ".usa-icon",
});

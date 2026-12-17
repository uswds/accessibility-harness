import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom, expectActualZoom } = createZoomDriver({
  name: "range-slider",
  labelSelector: ".usa-label",
});

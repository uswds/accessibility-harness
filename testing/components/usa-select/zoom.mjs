import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom, expectActualZoom } = createZoomDriver({
  name: "select",
  labelSelector: ".usa-label",
});

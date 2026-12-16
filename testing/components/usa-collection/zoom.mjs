import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "collection",
  labelSelector: ".usa-collection__heading a",
});

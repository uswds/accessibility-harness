import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "input-prefix-suffix",
  labelSelector: ".usa-label",
});

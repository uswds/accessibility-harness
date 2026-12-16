import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "alert",
  labelSelector: ".usa-alert__text",
});

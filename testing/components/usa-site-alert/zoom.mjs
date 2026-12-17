import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "site-alert",
  labelSelector: ".usa-site-alert a",
});

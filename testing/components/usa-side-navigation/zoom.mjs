import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "side-navigation",
  labelSelector: ".usa-sidenav a",
});

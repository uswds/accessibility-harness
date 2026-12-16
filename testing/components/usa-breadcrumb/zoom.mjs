import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "breadcrumb",
  labelSelector: ".usa-breadcrumb a",
});

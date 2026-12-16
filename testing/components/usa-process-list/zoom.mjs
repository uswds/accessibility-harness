import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "process-list",
  labelSelector: ".usa-process-list__heading",
});

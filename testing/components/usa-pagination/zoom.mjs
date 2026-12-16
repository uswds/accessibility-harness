import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "pagination",
  labelSelector: ".usa-pagination__button",
});

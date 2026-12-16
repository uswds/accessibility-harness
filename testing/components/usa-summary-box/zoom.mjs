import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "summary-box",
  labelSelector: ".usa-summary-box__link",
});

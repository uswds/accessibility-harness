import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "card",
  labelSelector: ".usa-card__heading",
});

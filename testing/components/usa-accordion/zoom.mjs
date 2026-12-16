import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "accordion",
  labelSelector: ".usa-accordion__button",
});

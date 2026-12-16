import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "prose",
  labelSelector: ".usa-prose > p",
});

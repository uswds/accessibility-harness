import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "memorable-date",
  labelSelector: 'label[for="memorable-date-day"]',
});

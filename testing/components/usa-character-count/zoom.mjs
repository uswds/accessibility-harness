import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "character-count",
  labelSelector: 'label[for="with-hint-input"]',
});

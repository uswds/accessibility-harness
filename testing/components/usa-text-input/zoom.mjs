import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "text-input",
  labelSelector: 'label[for="input-type-text"]',
});

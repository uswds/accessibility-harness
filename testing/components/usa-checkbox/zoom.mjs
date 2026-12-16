import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom, expectActualZoom } = createZoomDriver({
  name: "checkbox",
  labelSelector: ".usa-checkbox__label",
});

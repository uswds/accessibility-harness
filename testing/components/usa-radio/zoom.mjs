import { createZoomDriver } from "#support/zoom/driver.mjs";

export const { atEachZoom, expectActualZoom } = createZoomDriver({
  name: "radio",
  labelSelector: ".usa-radio__label",
});

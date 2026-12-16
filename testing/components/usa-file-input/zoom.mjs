import { createZoomDriver } from "#support/zoom/driver.mjs";
import { preparePage } from "#components/usa-file-input/files.mjs";

export const { atEachZoom } = createZoomDriver({
  name: "file-input",
  labelSelector: ".usa-label",
  preparePage,
});

import { createZoomDriver } from "#support/zoom/driver.mjs";
import {
  contextOptions,
  preparePage,
} from "#components/usa-date-picker/clock.mjs";

export const { atEachZoom, expectActualZoom } = createZoomDriver({
  name: "date-picker",
  labelSelector: "#appointment-date-label",
  contextOptions,
  preparePage,
});

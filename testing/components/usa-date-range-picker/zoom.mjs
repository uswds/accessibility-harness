import { createZoomDriver } from "#support/zoom/driver.mjs";
import {
  contextOptions,
  preparePage,
} from "#components/usa-date-picker/clock.mjs";

export const { atEachZoom, expectActualZoom } = createZoomDriver({
  name: "date-range-picker",
  labelSelector: "#event-date-start-label",
  contextOptions,
  preparePage,
});

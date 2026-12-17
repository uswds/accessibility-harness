import { createZoomDriver } from "#support/zoom/driver.mjs";

// The search field keeps one font size at every width; the site title
// shrinks below the header breakpoint, so it cannot show the zoom factor.
export const { atEachZoom, expectActualZoom } = createZoomDriver({
  name: "header",
  labelSelector: ".usa-search input",
});

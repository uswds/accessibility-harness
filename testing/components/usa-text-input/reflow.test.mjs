import { describe } from "vitest";
import { test } from "#components/usa-text-input/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { expectTextAndFieldsFit } from "#components/usa-text-input/fit.mjs";
import {
  errorInput,
  errorTextarea,
  fillFields,
  input,
  showcase,
  textarea,
} from "#components/usa-text-input/fields.mjs";

/** The review example's fields, each with the error the consumer shows. */
const reviewFields = [input, textarea].map((field) => ({
  ...field,
  errorId: `${field.id}-error`,
}));

describe("default variant", () => {
  test("[TI-R01] Labels, typed text and fields fit at 320px", async ({
    page,
    openTextInput,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTextInput("default");
    await fillFields(page);
    await expectTextAndFieldsFit(page, [input, textarea], { typed: true });
  });

  test("[TI-R02] Text spacing keeps the labels, typed text and fields readable", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("default");
    await page.addStyleTag({ content: textSpacingCss() });
    await fillFields(page);
    await expectTextAndFieldsFit(page, [input, textarea], { typed: true });
  });
});

describe("error variant", () => {
  test("[TI-R01] Labels, error messages, typed text and fields fit at 320px", async ({
    page,
    openTextInput,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTextInput("error");
    await fillFields(page);
    await expectTextAndFieldsFit(page, [errorInput, errorTextarea], {
      typed: true,
    });
  });

  test("[TI-R02] Text spacing keeps the labels, error messages, typed text and fields readable", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("error");
    await page.addStyleTag({ content: textSpacingCss() });
    await fillFields(page);
    await expectTextAndFieldsFit(page, [errorInput, errorTextarea], {
      typed: true,
    });
  });
});

describe("showcase variant", () => {
  test("[TI-R01] Every label, error message and field fits at 320px", async ({
    page,
    openTextInput,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTextInput("showcase");
    await expectTextAndFieldsFit(page, showcase);
  });

  test("[TI-R02] Text spacing keeps every label, error message and field readable", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("showcase");
    await page.addStyleTag({ content: textSpacingCss() });
    await expectTextAndFieldsFit(page, showcase);
  });
});

describe("width-2xs configuration", () => {
  test("[TI-R01] Labels and narrow fields fit at 320px with text typed", async ({
    page,
    openTextInput,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTextInput("width-2xs");
    await fillFields(page);
    await expectTextAndFieldsFit(page, [input, textarea]);
  });
});

describe("consumer review example", () => {
  test("[TI-R01] Labels, error messages and fields fit at 320px with the errors shown", async ({
    page,
    openTextInput,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTextInput("review");
    await page.getByRole("button", { name: "Review text" }).click();
    await expectTextAndFieldsFit(page, reviewFields);
  });
});

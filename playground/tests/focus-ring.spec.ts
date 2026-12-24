import { expect, test } from "@playwright/test";

for (const appearance of ["light", "dark"] as const) {
  test(`the selected segment shows the focus ring on keyboard focus (${appearance})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: appearance, reducedMotion: "reduce" });
    for (const [path, name, role] of [
      ["/components/form-controls", "Table", "button"],
      ["/components/tabs", "List", "tab"],
    ] as const) {
      await page.goto(path);
      const segment =
        role === "tab"
          ? page.getByRole("tablist", { name: "Display mode example" }).getByRole(role, { name, exact: true })
          : page.getByRole("group", { name: "Result view" }).getByRole(role, { name, exact: true });
      await segment.click();
      const shadow = () => segment.evaluate((element) => getComputedStyle(element).boxShadow);
      const unfocused = await shadow();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowLeft");
      await expect(segment).toBeFocused();
      await expect.poll(shadow).not.toBe(unfocused);
      await expect.poll(shadow).toContain("0px 0px 0px 2px");
    }
  });
}

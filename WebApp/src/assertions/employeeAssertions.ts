import { expect, Locator } from "@playwright/test";

export async function expectEmployeeRowToContain(
  row: Locator,
  expected: {
    firstName: string;
    middleName?: string;
    lastName: string;
  }
): Promise<void> {
  await expect(row).toBeVisible();
  await expect(row).toContainText(expected.firstName);
  if (expected.middleName) {
    await expect(row).toContainText(expected.middleName);
  }
  await expect(row).toContainText(expected.lastName);
}

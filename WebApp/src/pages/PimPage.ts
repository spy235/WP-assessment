import { expect, Locator, Page } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { EmployeeInput } from "../utils/employeeFactory";

type CreatedEmployee = {
  employeeNumber: string;
  employeeId: string;
};

export class PimPage {
  constructor(private readonly page: Page) {}

  private employeeIdInput(): Locator {
    return this.page.locator(".oxd-input-group")
      .filter({ has: this.page.getByText("Employee Id", { exact: true }) })
      .getByRole("textbox");
  }

  async openModule(): Promise<void> {
    await this.page.getByRole("link", { name: "PIM" }).click();
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\//);
  }

  async openEmployeeList(): Promise<void> {
    await this.page.getByRole("link", { name: "Employee List" }).click();
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/viewEmployeeList/);
    await expect(this.page.getByRole("heading", { name: "Employee Information" })).toBeVisible();
  }

  async openAddEmployee(): Promise<void> {
    await this.page.getByRole("link", { name: "Add Employee" }).click();
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/addEmployee/);
    await expect(this.page.getByRole("heading", { name: "Add Employee" })).toBeVisible();
  }

  async createEmployee(employee: EmployeeInput): Promise<CreatedEmployee> {
    await this.page.getByRole("textbox", { name: "First Name" }).fill(employee.firstName);
    await this.page.getByRole("textbox", { name: "Middle Name" }).fill(employee.middleName);
    await this.page.getByRole("textbox", { name: "Last Name" }).fill(employee.lastName);
    const idInput = this.employeeIdInput();
    await expect(idInput).toHaveValue(/\S/);
    const employeeId = randomBytes(5).toString("hex");
    await idInput.fill(employeeId);

    await Promise.all([
      this.page.waitForURL(/\/web\/index\.php\/pim\/viewPersonalDetails\/empNumber\/\d+/, {
        timeout: 30_000
      }),
      this.page.getByRole("button", { name: "Save" }).click()
    ]);
    await expect(this.page.getByRole("heading", { name: "Personal Details" })).toBeVisible({
      timeout: 30_000
    });

    const employeeNumberMatch = this.page.url().match(/empNumber\/(\d+)/);
    if (!employeeNumberMatch) {
      throw new Error(`Unable to parse employee number from URL: ${this.page.url()}`);
    }

    return { employeeNumber: employeeNumberMatch[1], employeeId };
  }

  async submitEmployeeForm(employee: Partial<EmployeeInput>): Promise<void> {
    await this.page.getByRole("textbox", { name: "First Name" }).fill(employee.firstName ?? "");
    await this.page.getByRole("textbox", { name: "Middle Name" }).fill(employee.middleName ?? "");
    await this.page.getByRole("textbox", { name: "Last Name" }).fill(employee.lastName ?? "");
    await this.page.getByRole("button", { name: "Save" }).click();
  }

  async searchEmployeeById(employeeId: string): Promise<void> {
    const resultSummary = this.page.getByText(/^\s*(?:\(\d+\) Records? Found|No Records Found)\s*$/);
    await expect(resultSummary.first()).toBeVisible();
    await this.employeeIdInput().fill(employeeId);
    const [response] = await Promise.all([
      this.page.waitForResponse(response => {
        const url = new URL(response.url());
        return response.request().method() === "GET"
          && url.pathname.endsWith("/api/v2/pim/employees")
          && url.searchParams.get("employeeId") === employeeId;
      }),
      this.page.getByRole("button", { name: "Search", exact: true }).click()
    ]);
    expect(response.ok(), `Employee search for ${employeeId} returned HTTP ${response.status()}`).toBe(true);
    await expect(resultSummary.first()).toBeVisible();
  }

  employeeRowById(employeeId: string): Locator {
    return this.page.getByRole("table").getByRole("row").filter({
      has: this.page.getByRole("cell", { name: employeeId, exact: true })
    });
  }

  async openEmployeeDetailsById(employeeId: string): Promise<void> {
    const row = this.employeeRowById(employeeId);
    await expect(row).toBeVisible();
    await row.click();
    await expect(this.page.getByRole("heading", { name: "Personal Details" })).toBeVisible();
  }

  async updateLastName(newLastName: string): Promise<void> {
    const personalForm = this.page.locator("form").first();
    const lastNameInput = personalForm.locator('input[name="lastName"]');

    await lastNameInput.fill(newLastName);
    await expect(lastNameInput).toHaveValue(newLastName);
    await personalForm.getByRole("button", { name: "Save" }).click();
    await expect(this.page.getByText("Successfully Updated")).toBeVisible();
  }

  async deleteEmployeeById(employeeId: string): Promise<void> {
    const row = this.employeeRowById(employeeId);
    await expect(row).toBeVisible();

    await row.getByRole("button").filter({ has: this.page.locator(".bi-trash") }).click();
    await this.page.getByRole("button", { name: "Yes, Delete" }).click();
    await expect(this.page.getByText("Successfully Deleted")).toBeVisible();
  }

  async expectRecordFoundCount(count: number): Promise<void> {
    await expect(this.page.getByRole("table").getByRole("row").filter({
      has: this.page.getByRole("cell")
    })).toHaveCount(count);
  }

  async expectNoRecordsFound(): Promise<void> {
    await this.expectRecordFoundCount(0);
    await expect(this.page.locator("span").filter({ hasText: "No Records Found" }).first()).toBeVisible();
  }

  async expectRequiredFieldError(): Promise<void> {
    const requiredErrors = this.page
      .locator("span.oxd-input-field-error-message")
      .filter({ hasText: "Required" });
    await expect(requiredErrors.first()).toBeVisible();
  }
}

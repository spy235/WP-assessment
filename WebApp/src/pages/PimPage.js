"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PimPage = void 0;
const test_1 = require("@playwright/test");
const node_crypto_1 = require("node:crypto");
class PimPage {
    page;
    constructor(page) {
        this.page = page;
    }
    employeeIdInput() {
        return this.page.locator(".oxd-input-group")
            .filter({ has: this.page.getByText("Employee Id", { exact: true }) })
            .getByRole("textbox");
    }
    async openModule() {
        await this.page.getByRole("link", { name: "PIM" }).click();
        await (0, test_1.expect)(this.page).toHaveURL(/\/web\/index\.php\/pim\//);
    }
    async openEmployeeList() {
        await this.page.getByRole("link", { name: "Employee List" }).click();
        await (0, test_1.expect)(this.page).toHaveURL(/\/web\/index\.php\/pim\/viewEmployeeList/);
        await (0, test_1.expect)(this.page.getByRole("heading", { name: "Employee Information" })).toBeVisible();
    }
    async openAddEmployee() {
        await this.page.getByRole("link", { name: "Add Employee" }).click();
        await (0, test_1.expect)(this.page).toHaveURL(/\/web\/index\.php\/pim\/addEmployee/);
        await (0, test_1.expect)(this.page.getByRole("heading", { name: "Add Employee" })).toBeVisible();
    }
    async createEmployee(employee) {
        await this.page.getByRole("textbox", { name: "First Name" }).fill(employee.firstName);
        await this.page.getByRole("textbox", { name: "Middle Name" }).fill(employee.middleName);
        await this.page.getByRole("textbox", { name: "Last Name" }).fill(employee.lastName);
        const idInput = this.employeeIdInput();
        await (0, test_1.expect)(idInput).toHaveValue(/\S/);
        const employeeId = (0, node_crypto_1.randomBytes)(5).toString("hex");
        await idInput.fill(employeeId);
        await Promise.all([
            this.page.waitForURL(/\/web\/index\.php\/pim\/viewPersonalDetails\/empNumber\/\d+/, {
                timeout: 30_000
            }),
            this.page.getByRole("button", { name: "Save" }).click()
        ]);
        await (0, test_1.expect)(this.page.getByRole("heading", { name: "Personal Details" })).toBeVisible({
            timeout: 30_000
        });
        const employeeNumberMatch = this.page.url().match(/empNumber\/(\d+)/);
        if (!employeeNumberMatch) {
            throw new Error(`Unable to parse employee number from URL: ${this.page.url()}`);
        }
        return { employeeNumber: employeeNumberMatch[1], employeeId };
    }
    async submitEmployeeForm(employee) {
        await this.page.getByRole("textbox", { name: "First Name" }).fill(employee.firstName ?? "");
        await this.page.getByRole("textbox", { name: "Middle Name" }).fill(employee.middleName ?? "");
        await this.page.getByRole("textbox", { name: "Last Name" }).fill(employee.lastName ?? "");
        await this.page.getByRole("button", { name: "Save" }).click();
    }
    async searchEmployeeById(employeeId) {
        const resultSummary = this.page.getByText(/^\s*(?:\(\d+\) Records? Found|No Records Found)\s*$/);
        await (0, test_1.expect)(resultSummary.first()).toBeVisible();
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
        (0, test_1.expect)(response.ok(), `Employee search for ${employeeId} returned HTTP ${response.status()}`).toBe(true);
        await (0, test_1.expect)(resultSummary.first()).toBeVisible();
    }
    employeeRowById(employeeId) {
        return this.page.getByRole("table").getByRole("row").filter({
            has: this.page.getByRole("cell", { name: employeeId, exact: true })
        });
    }
    async openEmployeeDetailsById(employeeId) {
        const row = this.employeeRowById(employeeId);
        await (0, test_1.expect)(row).toBeVisible();
        await row.click();
        await (0, test_1.expect)(this.page.getByRole("heading", { name: "Personal Details" })).toBeVisible();
    }
    async updateLastName(newLastName) {
        const personalForm = this.page.locator("form").first();
        const lastNameInput = personalForm.locator('input[name="lastName"]');
        await lastNameInput.fill(newLastName);
        await (0, test_1.expect)(lastNameInput).toHaveValue(newLastName);
        await personalForm.getByRole("button", { name: "Save" }).click();
        await (0, test_1.expect)(this.page.getByText("Successfully Updated")).toBeVisible();
    }
    async deleteEmployeeById(employeeId) {
        const row = this.employeeRowById(employeeId);
        await (0, test_1.expect)(row).toBeVisible();
        await row.getByRole("button").filter({ has: this.page.locator(".bi-trash") }).click();
        await this.page.getByRole("button", { name: "Yes, Delete" }).click();
        await (0, test_1.expect)(this.page.getByText("Successfully Deleted")).toBeVisible();
    }
    async expectRecordFoundCount(count) {
        await (0, test_1.expect)(this.page.getByRole("table").getByRole("row").filter({
            has: this.page.getByRole("cell")
        })).toHaveCount(count);
    }
    async expectNoRecordsFound() {
        await this.expectRecordFoundCount(0);
        await (0, test_1.expect)(this.page.locator("span").filter({ hasText: "No Records Found" }).first()).toBeVisible();
    }
    async expectRequiredFieldError() {
        const requiredErrors = this.page
            .locator("span.oxd-input-field-error-message")
            .filter({ hasText: "Required" });
        await (0, test_1.expect)(requiredErrors.first()).toBeVisible();
    }
}
exports.PimPage = PimPage;

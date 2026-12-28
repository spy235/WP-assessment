"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
const PimPage_1 = require("../src/pages/PimPage");
(0, test_1.test)("creates employees with fresh IDs instead of a duplicate suggested ID", async ({ page }) => {
    const submittedIds = [];
    await page.route("https://pim.test/add", route => route.fulfill({ contentType: "text/html", body: `
    <form action="/web/index.php/pim/viewPersonalDetails/empNumber/123">
      <input placeholder="First Name"><input placeholder="Middle Name"><input placeholder="Last Name">
      <div class="oxd-input-group"><label>Employee Id</label><input name="employeeId" value="0424"></div>
      <button>Save</button>
    </form>
  ` }));
    await page.route("**/viewPersonalDetails/empNumber/123?*", route => {
        const id = new URL(route.request().url()).searchParams.get("employeeId");
        (0, test_1.expect)(id).toBeTruthy();
        submittedIds.push(id);
        return route.fulfill({ contentType: "text/html", body: "<h1>Personal Details</h1>" });
    });
    const pim = new PimPage_1.PimPage(page);
    for (const firstName of ["Alex", "Sam"]) {
        await page.goto("https://pim.test/add");
        const created = await pim.createEmployee({ firstName, middleName: "", lastName: "Test" });
        (0, test_1.expect)(created.employeeId).toBe(submittedIds.at(-1));
        (0, test_1.expect)(created.employeeId).not.toBe("0424");
    }
    (0, test_1.expect)(new Set(submittedIds).size).toBe(2);
});
(0, test_1.test)("searches the ID field and distinguishes rows with the same name", async ({ page }) => {
    await page.route("https://pim.test/api/v2/pim/employees?employeeId=0123", route => route.fulfill({ json: {} }));
    await page.route("https://pim.test/", route => route.fulfill({ contentType: "text/html", body: `
    <span id="summary"></span>
    <form onsubmit="event.preventDefault(); if (summary.textContent) fetch('/api/v2/pim/employees?employeeId=' + this.employeeId.value)">
      <div class="oxd-input-group"><label>Employee Name</label><input></div>
      <div class="oxd-input-group"><label>Employee Id</label><input name="employeeId"></div>
      <button>Search</button>
    </form>
    <table>
      <thead><tr><th>Id</th><th>Name</th></tr></thead>
      <tbody>
        <tr><td>01230</td><td>John West</td></tr>
        <tr><td>0123</td><td>John East</td></tr>
      </tbody>
    </table>
  ` }));
    await page.goto("https://pim.test/");
    const pim = new PimPage_1.PimPage(page);
    await Promise.all([
        pim.searchEmployeeById("0123"),
        page.locator("#summary").evaluate(el => new Promise(resolve => {
            setTimeout(() => { el.textContent = " (2) Records Found"; resolve(); }, 300);
        }))
    ]);
    await pim.expectRecordFoundCount(2);
    await (0, test_1.expect)(pim.employeeRowById("0123")).toHaveText("0123John East");
});

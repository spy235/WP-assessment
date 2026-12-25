"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
const PimPage_1 = require("../src/pages/PimPage");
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

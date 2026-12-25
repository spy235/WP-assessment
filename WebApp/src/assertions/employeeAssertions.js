"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.expectEmployeeRowToContain = expectEmployeeRowToContain;
const test_1 = require("@playwright/test");
async function expectEmployeeRowToContain(row, expected) {
    await (0, test_1.expect)(row).toBeVisible();
    await (0, test_1.expect)(row).toContainText(expected.firstName);
    if (expected.middleName) {
        await (0, test_1.expect)(row).toContainText(expected.middleName);
    }
    await (0, test_1.expect)(row).toContainText(expected.lastName);
}

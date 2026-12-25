"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
const employeeAssertions_1 = require("../src/assertions/employeeAssertions");
const generateAiTestData_1 = require("../src/ai/generateAiTestData");
const validateAiData_1 = require("../src/ai/validateAiData");
const LoginPage_1 = require("../src/pages/LoginPage");
const PimPage_1 = require("../src/pages/PimPage");
const aiArtifacts_1 = require("../src/utils/aiArtifacts");
test_1.test.describe("OrangeHRM Employee Lifecycle", () => {
    let generated;
    test_1.test.beforeAll(async () => {
        generated = await (0, generateAiTestData_1.generateAiTestData)();
    });
    (0, test_1.test)("create, validate, update, delete and verify unaffected employee", async ({ page }, testInfo) => {
        const username = process.env.ORANGEHRM_USERNAME ?? "Admin";
        const password = process.env.ORANGEHRM_PASSWORD ?? "admin123";
        console.log(`[Generated test data: ${generated.source}]\n${generated.rawResponse}`);
        const validation = (0, validateAiData_1.validateAiData)(generated.rawResponse);
        const data = validation.data;
        const artifactPaths = await (0, aiArtifacts_1.writeAiArtifacts)(testInfo.outputDir, {
            prompt: generated.prompt,
            source: generated.source,
            rawResponse: generated.rawResponse,
            validatedData: data,
            rejectedNegativeScenarios: validation.rejectedNegativeScenarios
        });
        await testInfo.attach("ai-raw-response", {
            path: artifactPaths.rawResponsePath,
            contentType: "application/json"
        });
        await testInfo.attach("ai-validated-data", {
            path: artifactPaths.validatedDataPath,
            contentType: "application/json"
        });
        await testInfo.attach("ai-rejected-items", {
            path: artifactPaths.rejectedScenariosPath,
            contentType: "application/json"
        });
        await testInfo.attach("ai-prompt", {
            path: artifactPaths.promptPath,
            contentType: "text/plain"
        });
        const loginPage = new LoginPage_1.LoginPage(page);
        const pimPage = new PimPage_1.PimPage(page);
        await loginPage.goto();
        await loginPage.login(username, password);
        await pimPage.openModule();
        await pimPage.openAddEmployee();
        const employeeA = await pimPage.createEmployee(data.employeeA);
        (0, test_1.expect)(employeeA.employeeNumber).toMatch(/^\d+$/);
        await pimPage.openAddEmployee();
        const employeeB = await pimPage.createEmployee(data.employeeB);
        (0, test_1.expect)(employeeB.employeeNumber).toMatch(/^\d+$/);
        await pimPage.openEmployeeList();
        await pimPage.searchEmployeeById(employeeA.employeeId);
        await pimPage.expectRecordFoundCount(1);
        await (0, employeeAssertions_1.expectEmployeeRowToContain)(pimPage.employeeRowById(employeeA.employeeId), {
            firstName: data.employeeA.firstName,
            middleName: data.employeeA.middleName,
            lastName: data.employeeA.lastName
        });
        await pimPage.searchEmployeeById(employeeB.employeeId);
        await pimPage.expectRecordFoundCount(1);
        await (0, employeeAssertions_1.expectEmployeeRowToContain)(pimPage.employeeRowById(employeeB.employeeId), {
            firstName: data.employeeB.firstName,
            middleName: data.employeeB.middleName,
            lastName: data.employeeB.lastName
        });
        await pimPage.searchEmployeeById(employeeA.employeeId);
        await pimPage.openEmployeeDetailsById(employeeA.employeeId);
        await pimPage.updateLastName(data.updatedLastNameForA);
        await pimPage.openEmployeeList();
        await pimPage.searchEmployeeById(employeeA.employeeId);
        await pimPage.deleteEmployeeById(employeeA.employeeId);
        await pimPage.searchEmployeeById(employeeA.employeeId);
        await pimPage.expectNoRecordsFound();
        await pimPage.searchEmployeeById(employeeB.employeeId);
        await pimPage.expectRecordFoundCount(1);
        await (0, employeeAssertions_1.expectEmployeeRowToContain)(pimPage.employeeRowById(employeeB.employeeId), {
            firstName: data.employeeB.firstName,
            middleName: data.employeeB.middleName,
            lastName: data.employeeB.lastName
        });
        for (const scenario of data.negativeScenarios) {
            await pimPage.openAddEmployee();
            await pimPage.submitEmployeeForm(scenario.employee);
            await pimPage.expectRequiredFieldError();
        }
    });
});

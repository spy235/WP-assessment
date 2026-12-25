import { expect, test } from "@playwright/test";
import { expectEmployeeRowToContain } from "../src/assertions/employeeAssertions";
import { generateAiTestData, type GeneratedAiOutput } from "../src/ai/generateAiTestData";
import { validateAiData } from "../src/ai/validateAiData";
import { LoginPage } from "../src/pages/LoginPage";
import { PimPage } from "../src/pages/PimPage";
import { writeAiArtifacts } from "../src/utils/aiArtifacts";

test.describe("OrangeHRM Employee Lifecycle", () => {
  let generated: GeneratedAiOutput;

  test.beforeAll(async () => {
    generated = await generateAiTestData();
  });

  test("create, validate, update, delete and verify unaffected employee", async ({ page }, testInfo) => {
    const username = process.env.ORANGEHRM_USERNAME ?? "Admin";
    const password = process.env.ORANGEHRM_PASSWORD ?? "admin123";
  
    console.log(`[Generated test data: ${generated.source}]\n${generated.rawResponse}`);
    const validation = validateAiData(generated.rawResponse);
    const data = validation.data;

    const artifactPaths = await writeAiArtifacts(testInfo.outputDir, {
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

    const loginPage = new LoginPage(page);
    const pimPage = new PimPage(page);

    await loginPage.goto();
    await loginPage.login(username, password);

    await pimPage.openModule();

    // add employee
    
    // add employee a
    await pimPage.openAddEmployee();
    const employeeA = await pimPage.createEmployee(data.employeeA);
    expect(employeeA.employeeNumber).toMatch(/^\d+$/);
    
    // add employee b
    await pimPage.openAddEmployee();
    const employeeB = await pimPage.createEmployee(data.employeeB);
    expect(employeeB.employeeNumber).toMatch(/^\d+$/);

    // employee search 
    // employee search a
    await pimPage.openEmployeeList();
    await pimPage.searchEmployeeById(employeeA.employeeId);
    await pimPage.expectRecordFoundCount(1);
    await expectEmployeeRowToContain(pimPage.employeeRowById(employeeA.employeeId), {
      firstName: data.employeeA.firstName,
      middleName: data.employeeA.middleName,
      lastName: data.employeeA.lastName
    });

    // employee search b
    await pimPage.searchEmployeeById(employeeB.employeeId);
    await pimPage.expectRecordFoundCount(1);
    await expectEmployeeRowToContain(pimPage.employeeRowById(employeeB.employeeId), {
      firstName: data.employeeB.firstName,
      middleName: data.employeeB.middleName,
      lastName: data.employeeB.lastName
    });


    // update last name
    await pimPage.searchEmployeeById(employeeA.employeeId);
    await pimPage.openEmployeeDetailsById(employeeA.employeeId);
    await pimPage.updateLastName(data.updatedLastNameForA);

    // delete employee
    await pimPage.openEmployeeList();
    await pimPage.searchEmployeeById(employeeA.employeeId);

    // verify employee deletion
    await pimPage.deleteEmployeeById(employeeA.employeeId);
    await pimPage.searchEmployeeById(employeeA.employeeId);
    await pimPage.expectNoRecordsFound();

    // search empoyee b
    await pimPage.searchEmployeeById(employeeB.employeeId);
    await pimPage.expectRecordFoundCount(1);
    await expectEmployeeRowToContain(pimPage.employeeRowById(employeeB.employeeId), {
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

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
const validateAiData_1 = require("../src/ai/validateAiData");
const payload = JSON.stringify({
    positiveEmployees: [
        { firstName: "Ada", middleName: "M", lastName: "West" },
        { firstName: "Leo", middleName: "N", lastName: "East" }
    ],
    negativeScenarios: [
        { name: "missing-first", employee: { lastName: "West" }, expectedError: "Required" }
    ],
    updatedLastNameForA: "North"
});
(0, test_1.test)("validates fenced AI responses like plain JSON", () => {
    const plain = (0, validateAiData_1.validateAiData)(payload);
    (0, test_1.expect)((0, validateAiData_1.validateAiData)("```json\n" + payload + "\n```")).toEqual(plain);
    (0, test_1.expect)((0, validateAiData_1.validateAiData)("```\r\n" + payload + "\r\n```")).toEqual(plain);
});
(0, test_1.test)("normalizes a dotted middle initial but rejects other punctuated names", () => {
    const withMiddleName = (name) => payload.replace('"M"', JSON.stringify(name));
    (0, test_1.expect)((0, validateAiData_1.validateAiData)(withMiddleName("A.")).data.employeeA.middleName).toBe("A");
    (0, test_1.expect)(() => (0, validateAiData_1.validateAiData)(withMiddleName("Anne."))).toThrow(/positiveEmployees\[0\]\.middleName/);
    (0, test_1.expect)(() => (0, validateAiData_1.validateAiData)(payload.replace('"Ada"', '"A."'))).toThrow(/positiveEmployees\[0\]\.firstName/);
});
(0, test_1.test)("does not extract JSON from commentary or repair malformed fenced JSON", () => {
    (0, test_1.expect)(() => (0, validateAiData_1.validateAiData)("Example:\n```json\n" + payload + "\n```")).toThrow(/not valid JSON/);
    (0, test_1.expect)(() => (0, validateAiData_1.validateAiData)("```json\n{invalid}\n```")).toThrow(/not valid JSON/);
});

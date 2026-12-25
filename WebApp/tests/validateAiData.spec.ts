import { expect, test } from "@playwright/test";
import { validateAiData } from "../src/ai/validateAiData";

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

test("validates fenced AI responses like plain JSON", () => {
  const plain = validateAiData(payload);
  expect(validateAiData("```json\n" + payload + "\n```")).toEqual(plain);
  expect(validateAiData("```\r\n" + payload + "\r\n```")).toEqual(plain);
});

test("normalizes a dotted middle initial but rejects other punctuated names", () => {
  const withMiddleName = (name: string) => payload.replace('"M"', JSON.stringify(name));
  expect(validateAiData(withMiddleName("A.")).data.employeeA.middleName).toBe("A");
  expect(() => validateAiData(withMiddleName("Anne."))).toThrow(/positiveEmployees\[0\]\.middleName/);
  expect(() => validateAiData(payload.replace('"Ada"', '"A."'))).toThrow(/positiveEmployees\[0\]\.firstName/);
});

test("does not extract JSON from commentary or repair malformed fenced JSON", () => {
  expect(() => validateAiData("Example:\n```json\n" + payload + "\n```")).toThrow(/not valid JSON/);
  expect(() => validateAiData("```json\n{invalid}\n```")).toThrow(/not valid JSON/);
});

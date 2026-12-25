import { EmployeeInput, EmployeePair } from "../utils/employeeFactory";

type ValidationRejectedScenario = {
  index: number;
  reason: string;
  scenario: unknown;
};

type ValidNegativeScenario = {
  name: string;
  employee: EmployeeInput;
  expectedError: "Required";
};

export type ValidatedAiData = EmployeePair & {
  negativeScenarios: ValidNegativeScenario[];
};

export type ValidationOutput = {
  data: ValidatedAiData;
  rejectedNegativeScenarios: ValidationRejectedScenario[];
};

type AiPayload = {
  positiveEmployees: unknown;
  negativeScenarios: unknown;
  updatedLastNameForA: unknown;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asAlphaName(value: unknown, fieldName: string): string {
  if (typeof value !== "string") {
    throw new Error(`${fieldName} must be a string.`);
  }
  const trimmed = value.trim();
  if (!/^[A-Za-z]{1,30}$/.test(trimmed)) {
    throw new Error(`${fieldName} must match /^[A-Za-z]{1,30}$/. Received "${value}".`);
  }
  return trimmed;
}

function asEmployeeInput(value: unknown, path: string): EmployeeInput {
  if (!isObject(value)) {
    throw new Error(`${path} must be an object.`);
  }
  const middleName = typeof value.middleName === "string"
    ? value.middleName.trim().replace(/^([A-Za-z])\.$/, "$1")
    : value.middleName;
  return {
    firstName: asAlphaName(value.firstName, `${path}.firstName`),
    middleName: asAlphaName(middleName, `${path}.middleName`),
    lastName: asAlphaName(value.lastName, `${path}.lastName`)
  };
}

function parseAiPayload(rawResponse: string): AiPayload {
  const fenced = /^```(?:json)?[ \t]*\r?\n([\s\S]*)\r?\n```$/i.exec(rawResponse.trim());
  let parsed: unknown;
  try {
    parsed = JSON.parse(fenced ? fenced[1] : rawResponse);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`AI response is not valid JSON: ${message}`);
  }

  if (!isObject(parsed)) {
    throw new Error("AI response must be a JSON object.");
  }

  return {
    positiveEmployees: parsed.positiveEmployees,
    negativeScenarios: parsed.negativeScenarios,
    updatedLastNameForA: parsed.updatedLastNameForA
  };
}

function normalizeNegativeEmployee(value: unknown): EmployeeInput {
  if (!isObject(value)) {
    throw new Error("negative scenario employee must be an object.");
  }

  const firstName = typeof value.firstName === "string" ? value.firstName.trim() : "";
  const middleName = typeof value.middleName === "string" ? value.middleName.trim() : "";
  const lastName = typeof value.lastName === "string" ? value.lastName.trim() : "";

  return {
    firstName,
    middleName,
    lastName
  };
}

function validateNegativeScenarios(value: unknown): {
  valid: ValidNegativeScenario[];
  rejected: ValidationRejectedScenario[];
} {
  if (!Array.isArray(value)) {
    throw new Error("negativeScenarios must be an array.");
  }

  const valid: ValidNegativeScenario[] = [];
  const rejected: ValidationRejectedScenario[] = [];

  value.forEach((entry, index) => {
    if (!isObject(entry)) {
      rejected.push({ index, reason: "scenario must be an object", scenario: entry });
      return;
    }

    const name = typeof entry.name === "string" ? entry.name.trim() : "";
    const expectedError = typeof entry.expectedError === "string" ? entry.expectedError.trim() : "";
    const employee = normalizeNegativeEmployee(entry.employee);

    if (!name) {
      rejected.push({ index, reason: "name is required", scenario: entry });
      return;
    }
    if (expectedError !== "Required") {
      rejected.push({ index, reason: 'expectedError must be "Required"', scenario: entry });
      return;
    }

    const hasMissingMandatoryField = employee.firstName.length === 0 || employee.lastName.length === 0;
    if (!hasMissingMandatoryField) {
      rejected.push({
        index,
        reason: "scenario must have empty firstName or lastName for deterministic UI validation",
        scenario: entry
      });
      return;
    }

    valid.push({
      name,
      employee,
      expectedError: "Required"
    });
  });

  return { valid, rejected };
}

export function validateAiData(rawResponse: string): ValidationOutput {
  const payload = parseAiPayload(rawResponse);

  if (!Array.isArray(payload.positiveEmployees) || payload.positiveEmployees.length < 2) {
    throw new Error("positiveEmployees must contain at least two records.");
  }

  const employeeA = asEmployeeInput(payload.positiveEmployees[0], "positiveEmployees[0]");
  const employeeB = asEmployeeInput(payload.positiveEmployees[1], "positiveEmployees[1]");
  const updatedLastNameForA = asAlphaName(payload.updatedLastNameForA, "updatedLastNameForA");

  const { valid, rejected } = validateNegativeScenarios(payload.negativeScenarios);
  if (valid.length === 0) {
    throw new Error("No valid negative scenarios were produced after validation.");
  }

  return {
    data: {
      employeeA,
      employeeB,
      updatedLastNameForA,
      negativeScenarios: valid
    },
    rejectedNegativeScenarios: rejected
  };
}

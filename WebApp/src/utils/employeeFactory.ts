export type EmployeeInput = {
  firstName: string;
  middleName: string;
  lastName: string;
};

export type EmployeePair = {
  employeeA: EmployeeInput;
  employeeB: EmployeeInput;
  updatedLastNameForA: string;
};

function suffixFromTimestamp(date: Date): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let value = date.getTime();
  let output = "";

  for (let i = 0; i < 6; i += 1) {
    output = alphabet[value % 26] + output;
    value = Math.floor(value / 26);
  }

  return output;
}

export function createEmployeePair(now: Date = new Date()): EmployeePair {
  const suffix = suffixFromTimestamp(now);
  return {
    employeeA: {
      firstName: `AutoA${suffix}`,
      middleName: "M",
      lastName: "EmpA"
    },
    employeeB: {
      firstName: `AutoB${suffix}`,
      middleName: "N",
      lastName: "EmpB"
    },
    updatedLastNameForA: "EmpAUpdated"
  };
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createEmployeePair = createEmployeePair;
function suffixFromTimestamp(date) {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let value = date.getTime();
    let output = "";
    for (let i = 0; i < 6; i += 1) {
        output = alphabet[value % 26] + output;
        value = Math.floor(value / 26);
    }
    return output;
}
function createEmployeePair(now = new Date()) {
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

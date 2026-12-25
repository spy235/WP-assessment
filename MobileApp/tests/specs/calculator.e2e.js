const { expect } = require("@wdio/globals");
const calculator = require("../pageobjects/calculator.page");

const calculations = [
  {
    expression: "(25 + 15) × 3 − 10",
    tokens: ["25", "+", "15", "=", "×", "3", "=", "-", "10", "="],
    expected: "110"
  },
  { expression: "125 ÷ 5 + 18", tokens: ["125", "÷", "5", "+", "18", "="], expected: "43" },
  { expression: "99 × 2 − 45", tokens: ["99", "×", "2", "-", "45", "="], expected: "153" }
];

describe("Native Calculator calculations", () => {
  before(async () => {
    await calculator.dismissStartupWarning();
  });

  it("validates all required expressions and clears history", async () => {
    for (const { expression, tokens, expected } of calculations) {
      await calculator.clear();
      await calculator.enterSequence(tokens);
      const actual = await calculator.readResult();
      await expect(actual).toBe(expected);
      console.log(expression + " => expected " + expected + ", got " + actual);
    }
    await calculator.clear();
  });
});

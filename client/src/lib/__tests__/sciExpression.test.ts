import { describe, expect, it } from "vitest";
import { openBracket, operandFor } from "../sciExpression";

describe("scientific expression helpers", () => {
  it("drops the 0 placeholder after a closing bracket", () => {
    expect(operandFor("2×(3+4)", "0", true)).toBe("");
    expect(operandFor("sin(30)", "0", true)).toBe("");
  });

  it("keeps a real operand, including a typed zero", () => {
    expect(operandFor("2+", "0", true)).toBe("0");
    expect(operandFor("2+", "5", false)).toBe("5");
    expect(operandFor("", "0", true)).toBe("0");
  });

  it("opens a bracket without the 0 placeholder", () => {
    expect(openBracket("2×", "0", true)).toBe("2×(");
    expect(openBracket("27**", "0", true)).toBe("27**(");
    expect(openBracket("", "0", true)).toBe("(");
  });

  it("multiplies a typed number, zero included, by the bracket", () => {
    expect(openBracket("", "2", false)).toBe("2×(");
    expect(openBracket("2×", "0", false)).toBe("2×0×(");
  });
});

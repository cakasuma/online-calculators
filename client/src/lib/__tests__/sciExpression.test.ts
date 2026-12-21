import { describe, expect, it } from "vitest";
import { openBracket, operandFor } from "../sciExpression";

describe("scientific expression helpers", () => {
  it("drops the 0 placeholder after a closing bracket", () => {
    expect(operandFor("2×(3+4)", "0")).toBe("");
    expect(operandFor("sin(30)", "0")).toBe("");
  });

  it("keeps a real operand, including a typed zero after an operator", () => {
    expect(operandFor("2+", "0")).toBe("0");
    expect(operandFor("2+", "5")).toBe("5");
    expect(operandFor("", "0")).toBe("0");
  });

  it("opens a bracket without the 0 placeholder", () => {
    expect(openBracket("2×", "0")).toBe("2×(");
    expect(openBracket("27**", "0")).toBe("27**(");
    expect(openBracket("", "0")).toBe("(");
  });

  it("treats a number typed before ( as multiplication", () => {
    expect(openBracket("", "2")).toBe("2×(");
  });
});

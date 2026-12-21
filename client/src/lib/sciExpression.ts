// Helpers for building the scientific calculator's expression string.
//
// After an operator, "(" or ")", the display resets to "0" as a placeholder.
// That placeholder must not be glued onto the expression, or "2 × ( 3 + 4 ) ="
// becomes "2×0(3+4)0", which cannot be evaluated.

/** The display value to append before the next operator, ")" or "=". */
export function operandFor(expression: string, display: string): string {
  return display === "0" && /\)$/.test(expression) ? "" : display;
}

/** Expression after pressing "(": a typed number before it multiplies the bracket. */
export function openBracket(expression: string, display: string): string {
  return expression + (display === "0" ? "" : `${display}×`) + "(";
}

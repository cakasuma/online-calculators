// Helpers for building the scientific calculator's expression string.
//
// After an operator, "(" or ")", the display resets to "0" as a placeholder.
// That placeholder must not be glued onto the expression, or "2 × ( 3 + 4 ) ="
// becomes "2×0(3+4)0", which cannot be evaluated. A zero the user actually
// typed is a real operand and is kept, so the caller says which one it is.

/** The display value to append before the next operator, ")" or "=". */
export function operandFor(expression: string, display: string, placeholder: boolean): string {
  return placeholder && /\)$/.test(expression) ? "" : display;
}

/** Expression after pressing "(": a number on the display multiplies the bracket. */
export function openBracket(expression: string, display: string, placeholder: boolean): string {
  return expression + (placeholder ? "" : `${display}×`) + "(";
}

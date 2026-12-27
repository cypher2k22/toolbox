// DEF-02 – backtracking from the symptom in JsonFormatter.handleFormat
// Logic copied from components/tools/JsonFormatter.tsx
function validateAndParse(input) {           // returns null to mean "error"
  if (!input.trim()) return null;
  try { return JSON.parse(input); } catch { return null; }
}
console.log("Symptom: status says 'Valid JSON' but Format does not change the text\n");
console.log("Step 1  setText() is only called when  parsed !== null");
console.log("Step 2  so for this input validateAndParse() must have returned null");
console.log("Step 3  run validateAndParse() on several VALID inputs:\n");
for (const s of ['{"a":1}', "[1,2]", '"text"', "42", "true", "false", "null"]) {
  const parsed = validateAndParse(s);
  const formats = parsed !== null;
  console.log(`   ${s.padEnd(9)} -> parsed = ${JSON.stringify(parsed).padEnd(9)} formatted? ${formats ? "yes" : "NO  <-- defect"}`);
}
console.log("\nRoot cause: JSON.parse('null') === null, which collides with the value used to mean 'failed'.");
console.log("Fix: return { ok: true, value } / { ok: false } so a valid null is distinguishable.");

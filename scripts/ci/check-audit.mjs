// Fails when a production dependency has a high or critical advisory that is not
// listed in audit-exceptions.json. Anything unexpected (registry error, malformed
// or expired exception) also fails, so the gate cannot pass by accident.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const MAX_DAYS = 90;
const DAY_MS = 86_400_000;
const BLOCKING = new Set(["high", "critical"]);

/** Unique high/critical advisories in an `npm audit --json` report. */
export function blockingAdvisories(report) {
  if (!report?.vulnerabilities || !report?.metadata) {
    throw new Error(`npm audit returned no report: ${JSON.stringify(report?.message ?? report?.error ?? null)}`);
  }
  const found = new Map();
  for (const { via } of Object.values(report.vulnerabilities)) {
    for (const item of via) {
      // A string only names another vulnerable package, which has its own entry.
      if (typeof item === "string" || !BLOCKING.has(item.severity)) continue;
      const id = item.url.split("/").pop();
      found.set(id, { id, package: item.name, severity: item.severity, title: item.title });
    }
  }
  return [...found.values()];
}

/** Problems with the exceptions list itself. `today` is YYYY-MM-DD (UTC). */
export function exceptionProblems(exceptions, today) {
  const problems = [];
  const seen = new Set();
  for (const { id, reason, expires } of exceptions) {
    if (!id || !reason?.trim()) problems.push(`${id ?? "(no id)"}: id and reason are required`);
    if (seen.has(id)) problems.push(`${id}: listed twice`);
    seen.add(id);

    const time = /^\d{4}-\d{2}-\d{2}$/.test(expires ?? "") ? Date.parse(expires) : NaN;
    if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== expires) {
      problems.push(`${id}: expires must be a real YYYY-MM-DD date`);
      continue;
    }
    const daysLeft = (time - Date.parse(today)) / DAY_MS;
    if (daysLeft < 0) problems.push(`${id}: exception expired on ${expires}`);
    if (daysLeft > MAX_DAYS) problems.push(`${id}: expires more than ${MAX_DAYS} days from now`);
  }
  return problems;
}

export function evaluate(report, exceptions, today) {
  const advisories = blockingAdvisories(report);
  const excepted = new Set(exceptions.map((e) => e.id));
  const present = new Set(advisories.map((a) => a.id));
  return {
    errors: [
      ...exceptionProblems(exceptions, today),
      ...advisories
        .filter((a) => !excepted.has(a.id))
        .map((a) => `${a.id}: ${a.severity} in ${a.package} - ${a.title}`),
    ],
    unused: exceptions.filter((e) => !present.has(e.id)).map((e) => e.id),
    exceptedCount: advisories.filter((a) => excepted.has(a.id)).length,
  };
}

function main() {
  const exceptions = JSON.parse(readFileSync(new URL("./audit-exceptions.json", import.meta.url), "utf8"));
  // npm exits 1 when it finds anything, so the report decides, not the exit code.
  const { stdout, stderr, error } = spawnSync("npm", ["audit", "--omit=dev", "--package-lock-only", "--json"], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (error) throw error;
  if (!stdout.trim()) throw new Error(`npm audit printed nothing: ${stderr}`);

  const result = evaluate(JSON.parse(stdout), exceptions, new Date().toISOString().slice(0, 10));
  for (const id of result.unused) console.log(`::warning::${id} no longer matches anything; remove its exception`);
  for (const message of result.errors) console.log(`::error::${message}`);
  console.log(`${result.exceptedCount} excepted, ${result.errors.length} blocking`);
  if (result.errors.length > 0) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();

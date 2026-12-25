import assert from "node:assert/strict";
import { test } from "node:test";
import { blockingAdvisories, evaluate, exceptionProblems } from "./check-audit.mjs";

const TODAY = "2026-01-01";
const advisory = (id, severity) => ({
  name: "pkg",
  severity,
  title: "t",
  url: `https://github.com/advisories/${id}`,
});
const report = (...via) => ({ metadata: {}, vulnerabilities: { pkg: { via } } });
const exception = (over = {}) => ({ id: "GHSA-a", reason: "r", expires: "2026-02-01", ...over });

test("an unlisted high or critical advisory fails", () => {
  const { errors } = evaluate(report(advisory("GHSA-a", "high"), advisory("GHSA-b", "critical")), [], TODAY);
  assert.equal(errors.length, 2);
});

test("lower severities and references to other packages do not fail", () => {
  const { errors } = evaluate(report(advisory("GHSA-a", "moderate"), advisory("GHSA-b", "low"), "other"), [], TODAY);
  assert.deepEqual(errors, []);
});

test("a listed advisory passes, and does not cover a different one in the same package", () => {
  const both = report(advisory("GHSA-a", "high"), advisory("GHSA-b", "high"));
  const { errors, exceptedCount } = evaluate(both, [exception()], TODAY);
  assert.equal(exceptedCount, 1);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /GHSA-b/);
});

test("an expired exception fails even if its advisory is gone", () => {
  const { errors, unused } = evaluate(report(), [exception({ expires: "2025-12-31" })], TODAY);
  assert.match(errors[0], /expired/);
  assert.deepEqual(unused, ["GHSA-a"]);
});

test("an exception lasts through its expiry date, up to 90 days ahead", () => {
  assert.deepEqual(exceptionProblems([exception({ expires: TODAY })], TODAY), []);
  assert.deepEqual(exceptionProblems([exception({ expires: "2026-04-01" })], TODAY), []);
  assert.match(exceptionProblems([exception({ expires: "2026-04-02" })], TODAY)[0], /more than 90 days/);
});

test("a malformed exception fails", () => {
  for (const bad of [{ id: "" }, { reason: " " }, { expires: undefined }, { expires: "soon" }, { expires: "2026-02-30" }]) {
    assert.equal(exceptionProblems([exception(bad)], TODAY).length, 1, JSON.stringify(bad));
  }
  assert.match(exceptionProblems([exception(), exception()], TODAY)[0], /twice/);
});

test("a failed npm audit is an error, not a pass", () => {
  assert.throws(() => blockingAdvisories({ message: "registry unavailable" }), /registry unavailable/);
});

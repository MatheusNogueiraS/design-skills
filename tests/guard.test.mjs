// Tests for the guard rules. Secret-like strings are assembled at run time so
// this file itself never contains anything the guard (or GitHub) would flag.
import assert from "node:assert/strict";
import { test } from "node:test";
import { deriveCompanyTerms, labelFromDomain, scanLine } from "../scripts/lib/guard-rules.mjs";

const rules = (line, ctx) => scanLine(line, ctx).map((f) => f.rule);
const j = (...parts) => parts.join("");

test("blocks credentials", () => {
  assert.deepEqual(rules(j("key: AKIA", "ABCDEFGHIJKLMNOP")), ["secret"]);
  assert.ok(rules(j("token figd", "_", "abcdefghijklmnopqrstuvwxyz012")).includes("secret"));
  assert.ok(rules(j("gh", "p_", "a".repeat(36))).includes("secret"));
  assert.ok(rules(j("senha", ": ", "Sup3rSecreta!")).includes("secret"));
});

test("blocks private links from any design or workspace tool", () => {
  for (const url of [
    j("https:", "//www.fig", "ma.com/design/AbCdEfGhIjKlMn/Checkout"),
    j("https:", "//design.pen", "pot.app/#/workspace/123"),
    j("https:", "//acme.share", "point.com/sites/design"),
    j("https:", "//acme.atlass", "ian.net/wiki/x"),
    j("https:", "//docs.goo", "gle.com/document/d/abc123/edit"),
    j("https:", "//www.not", "ion.so/acme/Design-123"),
    j("https:", "//mi", "ro.com/app/board/uXjV="),
  ]) assert.deepEqual(rules(`see ${url}`), ["private-link"], url);
});

test("allows public pages", () => {
  for (const url of [
    "https://www.figma.com/community/file/123/kit",
    "https://agentskills.io/specification",
    "https://github.com/MatheusNogueiraS/design-skills",
    "http://localhost:3000",
    "https://acme.notion.site/public-page",
  ]) assert.deepEqual(rules(`see ${url}`), [], url);
});

test("blocks internal addresses", () => {
  assert.deepEqual(rules(j("https:", "//wiki.acme.", "corp/page")), ["internal-url"]);
  assert.deepEqual(rules(j("https:", "//intranet.", "acme.com/x")), ["internal-url"]);
  assert.deepEqual(rules(j("server at 10.", "2.3.4")), ["internal-url"]);
});

test("blocks personal data, allows placeholders", () => {
  assert.deepEqual(rules(j("ana.souza", "@", "acme-bank.com")), ["personal-data"]);
  assert.deepEqual(rules("name@example.com and no-reply@service.io"), []);
  assert.deepEqual(rules(j("CPF 529.982", ".247-25")), ["personal-data"]);
  assert.deepEqual(rules("CPF 111.222.333-44"), [], "invalid CPF checksum is ignored");
  assert.deepEqual(rules(j("card 4111 1111 ", "1111 1111")), ["personal-data"]);
});

test("derives company terms from the machine, never from webmail", () => {
  assert.equal(labelFromDomain("corp.acmecorp.com.br"), "acmecorp");
  assert.equal(labelFromDomain("acme.com"), "acme");
  assert.deepEqual(deriveCompanyTerms({ emails: [j("me", "@", "gmail.com")] }), []);
  assert.deepEqual(deriveCompanyTerms({ emails: [j("noreply", "@", "service.io")] }), [], "no-reply addresses are not an employer");
  const terms = deriveCompanyTerms({ emails: [j("me", "@", "acmecorp.com.br")], adDomain: "CORP.ACMECORP.LOCAL" });
  assert.ok(terms.includes("acmecorp") && terms.includes("acmecorp.com.br"));
  assert.deepEqual(rules("Built for Acmecorp mobile", { companyTerms: terms }), ["company-term"]);
  assert.deepEqual(rules("aacmecorpxyz", { companyTerms: terms }), [], "matches whole words only");
});

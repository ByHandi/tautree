import { describe, expect, it } from "vitest";

import { describeError, redactEmails } from "./auth-log";

describe("redactEmails", () => {
  it("removes addresses however a mail server writes them", () => {
    expect(redactEmails("Email (budi@example.com) could not be sent")).toBe(
      "Email ([email]) could not be sent",
    );
    expect(redactEmails("550 <budi.s+tag@mail.example.co.id>: Recipient rejected")).toBe(
      "550 <[email]>: Recipient rejected",
    );
    expect(redactEmails("a@example.com, b@example.com")).toBe("[email], [email]");
    expect(redactEmails("to=budi@localhost")).toBe("to=[email]");
  });

  it("leaves other text alone", () => {
    const text = "connect ECONNREFUSED 127.0.0.1:587 (node_modules/@auth/core/index.js:12)";
    expect(redactEmails(text)).toBe(text);
  });
});

describe("describeError", () => {
  it("includes the original error, without the address", () => {
    const original = new Error("Email (budi@example.com) could not be sent");
    const text = describeError(new Error("Sign-in failed", { cause: { err: original } }));

    expect(text).toContain("Sign-in failed");
    expect(text).toContain("Caused by: Error: Email ([email]) could not be sent");
    expect(text).not.toContain("budi@example.com");
  });
});

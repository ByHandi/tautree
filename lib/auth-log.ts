/**
 * Error logging for Auth.js without email addresses. A mail server that rejects a sign-in link
 * repeats the address in its answer, and Auth.js would write that to the logs.
 */

// No slash in the first part, so file paths such as `node_modules/@auth/core` stay readable.
const EMAIL = /[^\s@<>()[\]"'`,;:=/]+@[\p{L}\p{N}.-]+/gu;

/** Replace every email address in a text. */
export function redactEmails(text: string): string {
  return text.replace(EMAIL, "[email]");
}

/** Everything worth logging about an error: its stack, and those of the errors that caused it. */
export function describeError(error: Error): string {
  const parts = [error.stack ?? `${error.name}: ${error.message}`];
  // Auth.js wraps the original error as `cause.err`.
  const cause = error.cause as { err?: unknown } | undefined;
  if (cause?.err instanceof Error) parts.push(`Caused by: ${describeError(cause.err)}`);
  return redactEmails(parts.join("\n"));
}

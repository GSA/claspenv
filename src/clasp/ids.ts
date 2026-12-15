/**
 * Validate a script ID
 *
 * Google does not publish an official pattern for these IDs, but does state
 * that a project's script ID is its Drive ID.  A Drive ID has a documented
 * regex but no length constraints, although it is around 57 characters in
 * practice.  As a compromise, we use the documented regex with an arbitrary
 * length check.
 *
 * References:
 *
 * - https://developers.google.com/apps-script/api/reference/rest/v1/projects#Project
 * - https://developers.google.com/workspace/docs/api/concepts/document#document-id
 */
export function validateScriptID(
  input: string,
  handleInvalid: (invalid: string) => never,
): string {
  const normalized = input.trim();

  if (!normalized.match(/^[a-zA-Z0-9-_]{12,}$/)) {
    handleInvalid(JSON.stringify(input));
  }

  return normalized;
}

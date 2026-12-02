# 11 — Security and Privacy

## 1. First-release data handling

- Store learning data locally in browser IndexedDB.
- No account or backend is required for the first release.
- Do not transmit learning records, notes, profile data, assessment answers, or evidence to third-party analytics.
- External resources open only when the user clicks them.
- Explain clearly that clearing browser site data can remove local records.
- Encourage regular backups without claiming automatic backup exists.

## 2. Sensitive content

Users may store personal notes, career plans, repository links, or employer-related examples. The app should:
- Remind users not to store passwords, API keys, tokens, or confidential employer data.
- Collect only profile information needed for the product.
- Avoid logging note bodies, assessment answers, or imported backup contents to the console.
- Explain that exported backups may contain personal information and should be stored safely.

## 3. Input and link safety

- Validate imported JSON with a strict schema and file-size limit.
- Sanitize Markdown output; disable arbitrary HTML by default.
- Accept `https:` URLs and optionally `http:` with a warning; reject executable protocols such as `javascript:`.
- Open external links with safe `rel` attributes.
- Never evaluate imported strings as code.
- Render user-provided content as text unless it passes a safe renderer.

## 4. Local application safeguards

- Handle IndexedDB errors visibly.
- Use transactions for destructive and bulk operations.
- Offer pre-restore export.
- Do not silently overwrite current records during import.
- Provide clear permanent-reset confirmation.

## 5. Future cloud release

Before introducing sync:
- Add authentication and per-user authorization.
- Encrypt transport and use secure server-side storage.
- Keep secrets outside client bundles.
- Define retention, deletion, export, and account recovery behaviours.
- Define conflict resolution, backup, and restore.
- Publish a privacy notice and review applicable legal/security obligations.

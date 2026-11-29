# TERMINUS Security for VS Code

This companion runs locally on Windows, macOS, and Linux. It reads source files in the currently opened workspace and sends eligible source text to the configured TERMINUS API. It does not execute code or modify files.

## Use

1. Start TERMINUS locally, or deploy it to Vercel.
2. Open this folder in VS Code and install the extension package (development: open `extensions/vscode`, press F5 in an Extension Development Host).
3. Run **TERMINUS: Configure API and Session Token** from the Command Palette.
4. Paste a TERMINUS bearer token. VS Code SecretStorage stores it securely.
5. Run **TERMINUS: Scan Workspace**.
6. Review TERMINUS diagnostics in the Problems panel and details in the TERMINUS Security output channel.

Set `terminus.apiUrl` to your deployed same-origin API, for example `https://your-app.vercel.app/api`, when using Vercel.

## Safety limits

- First workspace folder only; no symlink traversal.
- Skips hidden folders and common dependency/build directories.
- At most 50 source files, 250 KB per file, 2 MB total per run.
- Source is sent to the configured TERMINUS API; if an AI provider is configured server-side, code may be forwarded to that provider.
- No shell execution, package installation, file writes, automatic patching, or test execution.
- Diagnostics are advisory; review before changing code.

// Optional: set REMOTION_BROWSER=<path to chrome.exe> to render with a local browser instead of
// Remotion's auto-downloaded headless shell (useful behind proxies that block the download).
import fs from "node:fs";

export const findBrowser = () => {
  const p = process.env.REMOTION_BROWSER;
  return p && fs.existsSync(p) ? p : null;
};

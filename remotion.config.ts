import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setCodec("h264");
// Good quality / size balance for Shorts & Reels uploads
Config.setCrf(18);

// Optional: render with a local Chrome instead of Remotion's downloaded headless shell.
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);

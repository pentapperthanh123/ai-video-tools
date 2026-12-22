/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs
 * (see scripts/studio-env.mjs, shared with render-stills / render-videos).
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";
import { publicDir, webpackOverride } from "./scripts/studio-env.mjs";

// webpack (not rspack): in Remotion 4.0.550 the rspack path does not apply overrideWebpackConfig, which the
// studio needs for @core/@themes/@packs/@projects aliases. The Node render scripts (bundle()) use webpack too.
Config.setRspack(false);
Config.setVideoImageFormat("png");
Config.setPixelFormat("yuv420p");
Config.setCodec("h264");
Config.setAudioCodec("aac");
Config.setChromiumOpenGlRenderer("angle");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(0.5);
// Studio code lives outside video/ (core/, themes/, packs/, projects/): resolve modules from video/node_modules.
Config.overrideWebpackConfig(webpackOverride);
// Each project serves its own public dir. Pick the project with STUDIO_PROJECT=<slug> (default: config/studio.config.json).
Config.setPublicDir(publicDir());

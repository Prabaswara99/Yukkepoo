/**
 * Generator Episode Baru Yuk Kepoo v8.0:
 *   node tools/new-episode.mjs <slug-episode> [--theme=<tema>] [--pattern=<pola>]
 *   node tools/new-episode.mjs --check
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = path.resolve(__dirname, "..");
const TEMPLATE_DIR = path.join(WORKSPACE_ROOT, "episodes", "_template-v7");

export const VALID_THEMES = [
  "indigo",
  "plum",
  "emerald",
  "teal",
  "daylight",
  "sunset",
  "clinical",
  "cyber",
  "cosmos",
  "savanna",
  "arctic",
  "volcano",
  "parchment",
  "candy",
  "forest",
  "blueprint",
];

export const VALID_PATTERNS = [
  "scale-zoom",
  "ab-split",
  "domino-pan",
  "cutaway",
  "interactive-test",
  "time-lapse",
  "scale-compare",
  "map-journey",
];

export function slugToPascal(slug) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("");
}

export function validateSlug(slug) {
  return /^[a-z0-9][a-z0-9-]*$/.test(slug);
}

function copyTemplateRecursive(srcDir, dstDir) {
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "out" || entry.name === ".vo-cache") continue;
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyTemplateRecursive(srcPath, dstPath);
    } else {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

function runCheck() {
  assert.equal(validateSlug("ep06-kenapa-menguap-menular"), true);
  assert.equal(validateSlug("../bad-slug"), false);
  assert.equal(validateSlug("Ep06"), false);
  assert.equal(slugToPascal("ep06-kenapa-menguap-menular"), "Ep06KenapaMenguapMenular");
  assert.ok(VALID_THEMES.includes("sunset") && VALID_THEMES.includes("cyber"));
  assert.ok(VALID_THEMES.includes("cosmos") && VALID_THEMES.includes("blueprint") && VALID_THEMES.includes("savanna"));
  assert.ok(VALID_PATTERNS.includes("cutaway") && VALID_PATTERNS.includes("scale-compare"));
  console.log("OK --check passed");
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes("--check")) {
    runCheck();
    return;
  }

  const slug = args.find((a) => !a.startsWith("--"));
  const themeArg = args.find((a) => a.startsWith("--theme="));
  const theme = themeArg ? themeArg.slice("--theme=".length) : "";
  const patternArg = args.find((a) => a.startsWith("--pattern="));
  const pattern = patternArg ? patternArg.slice("--pattern=".length) : "";

  if (!slug || !validateSlug(slug)) {
    throw new Error("Gunakan slug huruf kecil & tanda hubung, contoh: node tools/new-episode.mjs ep15-topik-baru --theme=blueprint --pattern=cutaway");
  }
  if (theme && !VALID_THEMES.includes(theme)) {
    throw new Error(`Tema '${theme}' tidak valid. Pilihan: ${VALID_THEMES.join(", ")}`);
  }
  if (pattern && !VALID_PATTERNS.includes(pattern)) {
    throw new Error(`Pola visual '${pattern}' tidak valid. Pilihan: ${VALID_PATTERNS.join(", ")}`);
  }

  const targetDir = path.join(WORKSPACE_ROOT, "episodes", slug);
  if (fs.existsSync(targetDir)) {
    throw new Error(`Folder episode sudah ada: ${targetDir}`);
  }

  const compId = slugToPascal(slug);
  copyTemplateRecursive(TEMPLATE_DIR, targetDir);

  const rootNodeModules = path.join(WORKSPACE_ROOT, "node_modules");
  const targetNodeModules = path.join(targetDir, "node_modules");
  if (fs.existsSync(rootNodeModules)) {
    fs.symlinkSync(rootNodeModules, targetNodeModules, "junction");
  }

  // Update package.json
  const pkgPath = path.join(targetDir, "package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  pkg.name = `yuk-kepoo-${slug}`;
  pkg.scripts.render = `remotion render ${compId} out/${slug}.mp4`;
  if (pkg.scripts.qa) pkg.scripts.qa = pkg.scripts.qa.replace(/<slug>/g, slug);
  if (pkg.scripts.verify) pkg.scripts.verify = pkg.scripts.verify.replace(/<slug>/g, slug);
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf8");

  // Update src/Root.tsx
  const rootTsxPath = path.join(targetDir, "src", "Root.tsx");
  let rootTsx = fs.readFileSync(rootTsxPath, "utf8");
  rootTsx = rootTsx
    .replace(/import\s+\{[^}]*BrandingStillsV5[^}]*\}\s+from\s+"\.\/BrandingStillsV5";\r?\n?/g, "")
    .replace('import { BrandBannerV5, BrandLogoV5, CastShowcaseV5 } from "./BrandingStillsV5";\r\n', "")
    .replace('import { BrandBannerV5, BrandLogoV5, CastShowcaseV5 } from "./BrandingStillsV5";\n', "")
    .replace('id="EpisodeV5"', `id="${compId}"`)
    .replace('id="ThumbnailV5"', `id="${compId}Thumbnail"`)
    .replace(/\s*<Still id="BrandLogoV5"[\s\S]*?<Still id="(?:BrandBannerV5|CastShowcaseV5)"[\s\S]*?\/>/m, "");
  fs.writeFileSync(rootTsxPath, rootTsx, "utf8");

  const brandStillsPath = path.join(targetDir, "src", "BrandingStillsV5.tsx");
  if (fs.existsSync(brandStillsPath)) fs.unlinkSync(brandStillsPath);

  // Update episodeCode di scripts/produce_audio_v5.mjs
  const audioScriptPath = path.join(targetDir, "scripts", "produce_audio_v5.mjs");
  let audioScript = fs.readFileSync(audioScriptPath, "utf8");
  audioScript = audioScript.replace(/episodeCode:\s*"[^"]+"/, `episodeCode: "${slug.toUpperCase()}"`);
  fs.writeFileSync(audioScriptPath, audioScript, "utf8");

  // Terapkan tema warna bila --theme diberikan
  if (theme) {
    for (const file of ["EpisodeV5.tsx", "ThumbnailV5.tsx"]) {
      const p = path.join(targetDir, "src", file);
      if (fs.existsSync(p)) {
        const txt = fs.readFileSync(p, "utf8").replace(/V5_THEMES\.[a-z]+/g, `V5_THEMES.${theme}`);
        fs.writeFileSync(p, txt, "utf8");
      }
    }
  }

  console.log(`OK Episode v7 baru dibuat: episodes/${slug}`);
  console.log(`   Komposisi : ${compId} (Thumbnail: ${compId}Thumbnail)`);
  if (theme) console.log(`   Tema      : ${theme}`);
  if (pattern) console.log(`   Pola      : ${pattern}`);

  const indexPath = path.join(WORKSPACE_ROOT, "episodes", "episodes-index.json");
  if (fs.existsSync(indexPath)) {
    const idx = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    const recent = (idx.episodes || []).slice(-2);
    if (recent.length > 0) {
      console.log("   Rotasi (hindari pengulangan 2 episode terakhir):");
      for (const ep of recent) {
        console.log(
          `     - ${ep.slug}: themes=${ep.themes.join("->")} | pattern=${ep.visualPattern || "scale-zoom"} | cast=${(ep.cast || []).join(",")} | music=${ep.musicTrack}`,
        );
      }
    }
  }
  console.log(`   Lanjut    : cd episodes/${slug} && npm run vo:check && npm run verify`);
}

try {
  main();
} catch (err) {
  console.error("ERROR:", err.message);
  process.exit(1);
}

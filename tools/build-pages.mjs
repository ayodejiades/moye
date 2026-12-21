// Run from the repository root. Stage only public application code, never .env,
// database endpoints or deployment credentials. Leave the normal Next build alone.
import { constants, cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync, rmSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const output = resolve("out");
const text = p => readFileSync(p, "utf8");
const write = (p, value) => writeFileSync(join(stage, p), value);
const localFont = process.env.MOYE_LEXEND_PATH;
if (existsSync(output)) throw Error("Keep the existing out folder. Rename it before rebuilding.");
const stage = mkdtempSync(join(tmpdir(), "moye-static-"));
try {
  for (const entry of ["app", "components", "lib", "public", "evidence", "package.json", "tsconfig.json",
    "postcss.config.mjs", "tailwind.config.ts", "node_modules"]) {
    cpSync(entry, join(stage, entry), {
      recursive: true, verbatimSymlinks: true, mode: constants.COPYFILE_FICLONE,
      filter: source => !["app/api","node_modules/.cache","node_modules/.pnpm-store"].includes(source.replaceAll("\\", "/"))
    });
  }
  if (existsSync(join(stage, "app/api"))) throw Error("Static target cannot contain private API routes");
  const googleOn = process.env.NEXT_PUBLIC_ADULT_GOOGLE === "1" ? "1" : "0";
  // The switch is written into the build. Left unset, the bundler cannot tell it is off and ships the library.
  write("next.config.mjs", 'export default {output:"export",images:{unoptimized:true},poweredByHeader:false,env:{NEXT_PUBLIC_ADULT_GOOGLE:"' + googleOn + '"}};\n');
  if (localFont) {
    cpSync(localFont, join(stage, "app/lexend.woff2"));
    const layout = text("app/layout.tsx");
    if (!layout.includes("next/font/google") || !layout.includes("const lexend = Lexend(")) {
      throw Error("Local font substitution only supports the original layout. Omit MOYE_LEXEND_PATH after vendoring.");
    }
    write("app/layout.tsx", layout.replace('import { Lexend } from "next/font/google";','import localFont from "next/font/local";')
      .replace(/const lexend = Lexend\([\s\S]*?\}\);/, 'const lexend = localFont({src:"./lexend.woff2",weight:"400 700",variable:"--font-lexend"});'));
  }
  execFileSync(process.execPath, [join(stage, "node_modules/next/dist/bin/next"), "build", "--webpack"], {
    cwd: stage, stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", DEMO_MODE: "1" }
  });
  const out = join(stage, "out");
  const hash = createHash("sha256");
  const urls = [];
  const sizes = {};
  let bytes = 0;
  const files = readdirSync(out,{recursive:true}).filter(f=>statSync(join(out,f)).isFile()).sort();
  if (files.length + 1 > 20000) throw Error("Too many files for Pages Free");
  for (const file of files) {
    const path = file.replaceAll("\\", "/");
    if (/^(_worker\.js|functions\/|api\/|\.env)|\.map$/.test(path)) throw Error("Unexpected public file: " + path);
    const content = readFileSync(join(out,file));
    if (content.length > 25*1024*1024) throw Error("File too large: " + path);
    if (path === "404.html" || path.startsWith("_not-found") || path === "sw.js" || path === "_headers") continue;
    // The sign in return address carries a one time code. It is never saved for offline use.
    if (/^account-return[./]/.test(path)) continue;
    if (googleOn === "0" && path.endsWith(".js") && /GoTrueClient/.test(content.toString("utf8"))) throw Error("Account library in a build with Google off: " + path);
    const url = "/" + (path === "index.html" ? "" : path.replace(/\.html$/, ""));
    urls.push(url);
    sizes[url] = content.length;
    hash.update(path).update(content);
    bytes += content.length;
  }
  for (const key of ["/", "/start", "/learn", "/lesson", "/lesson/r1", "/grownups", "/done", "/hive", "/proof", "/privacy", "/offline", "/manifest.webmanifest"]) {
    if (!urls.includes(key)) throw Error("Missing offline route: " + key);
  }
  // Recordings are optional: a device voice reads every line when a recording is missing.
  // So are the pictures of the landing page's two other worlds: they save themselves the first time one is picked.
  const packs = {core: {files: [], bytes: 0}, voice: {files: [], bytes: 0}, scenery: {files: [], bytes: 0}};
  for (const url of urls) {
    const pack = /^\/voice\/.+\.mp3$/.test(url) ? packs.voice : /^\/lands\/(dinosaurs|space)-/.test(url) ? packs.scenery : packs.core;
    pack.files.push(url);
    pack.bytes += sizes[url];
  }
  if (packs.core.bytes > 8*1024*1024) throw Error("Core pack over its 8 MB budget. Move something optional into its own pack.");
  const worker = text("tools/pages-cache.js");
  const version = hash.update(worker).digest("hex").slice(0,20);
  write("out/sw.js", "const CACHE = " + JSON.stringify("moye-static-"+version) + ";\nconst PACKS = " + JSON.stringify(packs) + ";\n" + worker);
  write("out/_headers", "/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: SAMEORIGIN\n  Referrer-Policy: no-referrer\n/account-return*\n  Cache-Control: no-store\n/sw.js\n  Cache-Control: no-cache, no-store, must-revalidate\n");
  cpSync(out, output, {recursive:true,force:false,errorOnExist:true});
  console.log(JSON.stringify({version,precache:urls.length,bytes,core:{files:packs.core.files.length,bytes:packs.core.bytes},voice:{files:packs.voice.files.length,bytes:packs.voice.bytes},scenery:{files:packs.scenery.files.length,bytes:packs.scenery.bytes}}));
} finally {
  rmSync(stage,{recursive:true,force:true});
}

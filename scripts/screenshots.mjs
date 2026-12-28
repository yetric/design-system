// Takes pictures of stories in a built Storybook, and compares two sets of them.
//
//   node scripts/screenshots.mjs take storybook-static shots/new
//   node scripts/screenshots.mjs compare shots/old shots/new shots/diff
//
// CI takes one set from the base branch and one from the pull request, on the same machine, so
// there are no pictures to keep in the repo and no difference between computers.
//
// Which stories: the first story of each component, in the light and the dark theme, and every
// story with the tag "screenshot". A story with the tag "no-screenshot" is left out.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { PNG } from "pngjs";

const [command, ...args] = process.argv.slice(2);
const THEMES = ["light", "dark"];
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

function serve(folder) {
  const server = http.createServer((request, response) => {
    const name = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const file = path.join(folder, path.normalize(name === "/" ? "/index.html" : name));
    if (!file.startsWith(path.resolve(folder)) || !fs.existsSync(file)) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      "content-type": TYPES[path.extname(file)] ?? "application/octet-stream",
    });
    fs.createReadStream(file).pipe(response);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

function chooseStories(index) {
  const stories = Object.values(index.entries).filter(
    (entry) => entry.type === "story" && !entry.tags?.includes("no-screenshot")
  );
  const firstOfTitle = new Map();
  for (const story of stories)
    if (!firstOfTitle.has(story.title)) firstOfTitle.set(story.title, story.id);
  return stories.filter(
    (story) => firstOfTitle.get(story.title) === story.id || story.tags?.includes("screenshot")
  );
}

/** The stories that could not be pictured, in the folder with the pictures. */
const FAILED = "failed.json";

async function take(folder, out) {
  const index = JSON.parse(fs.readFileSync(path.join(folder, "index.json"), "utf8"));
  const stories = chooseStories(index);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const server = await serve(path.resolve(folder));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  const failed = [];
  // A few pages at a time. Each has its own context, so one story cannot change the next.
  const queue = stories.flatMap((story) => THEMES.map((theme) => ({ story, theme })));
  const worker = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const { story, theme } = job;
      const context = await browser.newContext({
        viewport: { width: 1000, height: 700 },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
      });
      // Pictures and map tiles from other servers load at their own pace, or not at all. Without
      // them, two runs show the same.
      await context.route(
        (url) => url.hostname !== "127.0.0.1",
        (route) => route.abort()
      );
      // Storybook says when the story is drawn and its play function has run, also for a story
      // that draws nothing in the root, such as a toast.
      await context.addInitScript(() => {
        const ends = [
          "storyRendered",
          "storyErrored",
          "storyThrewException",
          "playFunctionThrewException",
          "storyMissing",
        ];
        const listen = () => {
          const channel = window.__STORYBOOK_ADDONS_CHANNEL__;
          if (!channel) return void setTimeout(listen, 10);
          for (const name of ends) channel.on(name, () => (window.__storyIsDrawn = true));
        };
        listen();
      });
      const page = await context.newPage();
      try {
        await page.goto(
          `${origin}/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}`,
          { waitUntil: "load" }
        );
        await page.waitForFunction(() => window.__storyIsDrawn === true, null, { timeout: 30_000 });
        // Nothing moves, blinks or loads late in a picture.
        await page.addStyleTag({
          content:
            "*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }",
        });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(250);
        await page.screenshot({
          path: path.join(out, `${story.id}--${theme}.png`),
          fullPage: true,
        });
      } catch (error) {
        failed.push(`${story.id} (${theme}): ${error.message.split("\n")[0]}`);
      }
      await context.close();
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  await browser.close();
  server.close();
  console.log(`${stories.length * THEMES.length - failed.length} pictures in ${out}`);
  // Not an error: the comparison lists a story without a picture as new or gone, and says why.
  fs.writeFileSync(path.join(out, FAILED), JSON.stringify(failed, null, 2));
  if (failed.length > 0) console.error(`No picture of:\n${failed.join("\n")}`);
}

/** The share of pixels that differ, and a picture that marks them. */
function difference(fileA, fileB) {
  const a = PNG.sync.read(fs.readFileSync(fileA));
  const b = PNG.sync.read(fs.readFileSync(fileB));
  const width = Math.max(a.width, b.width);
  const height = Math.max(a.height, b.height);
  const marked = new PNG({ width, height });
  let changed = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const inA = x < a.width && y < a.height;
      const inB = x < b.width && y < b.height;
      const at = (image) => (image.width * y + x) * 4;
      let differs = !inA || !inB;
      // Two runs of the same page give the same pixels here, so only rounding is let through.
      // A token that moves a few steps is a change to report.
      for (let channel = 0; channel < 4 && !differs; channel++) {
        differs = Math.abs(a.data[at(a) + channel] - b.data[at(b) + channel]) > 2;
      }
      const to = (width * y + x) * 4;
      if (differs) {
        changed++;
        marked.data.set([255, 0, 80, 255], to);
      } else {
        // The new picture, faded, so the marks can be placed.
        for (let channel = 0; channel < 3; channel++) {
          marked.data[to + channel] = 255 - (255 - b.data[at(b) + channel]) / 4;
        }
        marked.data[to + 3] = 255;
      }
    }
  }
  return {
    share: changed / (width * height),
    marked,
    sized: a.width !== b.width || a.height !== b.height,
  };
}

function compare(before, after, out) {
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const pictures = (folder) =>
    new Set(fs.readdirSync(folder).filter((name) => name.endsWith(".png")));
  const failures = (folder) => {
    const file = path.join(folder, FAILED);
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [];
  };
  const old = pictures(before);
  const now = pictures(after);
  const rows = [];
  for (const name of [...now].sort()) {
    if (!old.has(name)) {
      rows.push([name, "new"]);
      fs.copyFileSync(path.join(after, name), path.join(out, name.replace(".png", ".new.png")));
      continue;
    }
    const a = path.join(before, name);
    const b = path.join(after, name);
    if (fs.readFileSync(a).equals(fs.readFileSync(b))) continue;
    const { share, marked, sized } = difference(a, b);
    // Below one pixel in ten thousand it is noise.
    if (share < 0.0001 && !sized) continue;
    rows.push([
      name,
      `${(share * 100).toFixed(2)} % of the pixels${sized ? ", and another size" : ""}`,
    ]);
    fs.copyFileSync(a, path.join(out, name.replace(".png", ".before.png")));
    fs.copyFileSync(b, path.join(out, name.replace(".png", ".after.png")));
    fs.writeFileSync(path.join(out, name.replace(".png", ".diff.png")), PNG.sync.write(marked));
  }
  for (const name of [...old].sort()) if (!now.has(name)) rows.push([name, "gone"]);

  const missing = [
    ...failures(after).map((line) => `- This branch: ${line}`),
    ...failures(before).map((line) => `- The base branch: ${line}`),
  ];
  const report =
    (rows.length === 0
      ? `## Screenshots\n\nNo story looks different (${now.size} pictures compared).\n`
      : `## Screenshots\n\n${rows.length} of ${now.size} pictures differ from the base branch. ` +
        `The pictures are in the artifact \`screenshots\`. Check that each change is meant.\n\n` +
        `| Story and theme | Change |\n| --- | --- |\n` +
        rows.map(([name, change]) => `| \`${name.replace(".png", "")}\` | ${change} |`).join("\n") +
        "\n") +
    (missing.length === 0
      ? ""
      : `\nNo picture could be taken of these, so they are not compared:\n\n${missing.join("\n")}\n`);
  fs.writeFileSync(path.join(out, "report.md"), report);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
  console.log(report);
}

if (command === "take" && args.length === 2) await take(...args);
else if (command === "compare" && args.length === 3) compare(...args);
else {
  console.error(
    "Usage: screenshots.mjs take <storybook folder> <out> | compare <before> <after> <out>"
  );
  process.exit(1);
}

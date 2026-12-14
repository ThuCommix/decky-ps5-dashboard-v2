import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const build = path.join(root, ".test-dist");

const settings = require("../.test-dist/settings.js");
const trophyParse = require("../.test-dist/trophyParse.js");
const trophyStats = require("../.test-dist/trophyStats.js");
const format = require("../.test-dist/format.js");
const geometry = require("../.test-dist/homeGeometry.js");

test("withDefaults fills new settings and normalizes stored values", () => {
  const out = settings.withDefaults({});
  assert.equal(out.recentCount, 10);
  assert.deepEqual(out.pinnedApps, []);
  assert.deepEqual(out.homeCollectionRows, []);
  assert.equal(out.reduceMotion, false);
  assert.equal(out.backgroundImage, "");

  assert.equal(settings.withDefaults({ recentCount: 1 }).recentCount, settings.MIN_RECENT_COUNT);
  assert.equal(settings.withDefaults({ recentCount: 999 }).recentCount, settings.MAX_RECENT_COUNT);
  assert.equal(settings.withDefaults({ recentCount: "nope" }).recentCount, 10);
  assert.deepEqual(settings.withDefaults({ pinnedApps: [5, 5, "7", -1, "x", 0, 3.2] }).pinnedApps, [5, 7]);
  assert.deepEqual(settings.withDefaults({ homeCollectionRows: ["a", "a", "b", "c", "d"] }).homeCollectionRows, ["a", "b", "c"]);
  assert.equal(settings.withDefaults({ background: "image" }).background, "art");
  assert.equal(settings.withDefaults({ background: "image", backgroundImage: "file:///a.png" }).background, "image");
});

test("setHomeRowSlot moves, removes and never duplicates rows", () => {
  assert.deepEqual(settings.setHomeRowSlot(["favorites", "installed", "shortcuts"], 1, "none"), ["favorites", "shortcuts"]);
  assert.deepEqual(settings.setHomeRowSlot(["favorites", "installed", "shortcuts"], 0, "shortcuts"), ["shortcuts", "installed"]);
  assert.deepEqual(settings.setHomeRowSlot(["favorites"], 2, "installed"), ["favorites", "installed"]);
  assert.deepEqual(settings.normalizeHomeRows(["bogus", "installed", "installed"]), ["installed"]);
});

test("collection row slots and pinned apps behave like small ordered lists", () => {
  assert.deepEqual(settings.setCollectionRowSlot(["a", "b"], 0, null), ["b"]);
  assert.deepEqual(settings.setCollectionRowSlot(["a", "b"], 0, "b"), ["b"]);
  assert.deepEqual(settings.setCollectionRowSlot(["a", "b"], 5, "c"), ["a", "b", "c"]);
  assert.deepEqual(settings.setCollectionRowSlot(["a", "b", "c"], 1, "d"), ["a", "d", "c"]);
  assert.deepEqual(settings.togglePinnedApp([1, 2], 3), [1, 2, 3]);
  assert.deepEqual(settings.togglePinnedApp([1, 2, 3], 2), [1, 3]);
});

test("parseTrophies maps achievement rarity to tiers and builds the set", () => {
  const response = {
    data: {
      rgAchievements: [
        { strID: "a", strName: "Bronze", strDescription: "b", flAchieved: 40, bAchieved: true, rtUnlocked: 100, strImage: "i" },
        { strID: "b", strName: "Gold", strDescription: "g", flAchieved: 5, bAchieved: false },
        { strID: "c", strName: "Silver", strDescription: "s", flAchieved: 20, bAchieved: true, rtUnlocked: 200, flMaxProgress: 10, flCurrentProgress: 4 },
      ],
    },
  };
  const set = trophyParse.parseTrophies(42, JSON.stringify(response));
  assert.ok(set);
  assert.equal(set.done, 2);
  assert.equal(set.total, 3);
  assert.equal(set.platinum, false);
  assert.deepEqual(set.tiers, {
    platinum: { total: 1, earned: 0 },
    gold: { total: 1, earned: 0 },
    silver: { total: 1, earned: 1 },
    bronze: { total: 1, earned: 1 },
  });
  assert.equal(set.items[0].tier, "platinum");
  assert.equal(set.items[0].achieved, false);
  assert.equal(set.items[1].name, "Gold"); // rare tier first, locked before earned within tier only
  const silver = set.items.find((t) => t.id === "c");
  assert.deepEqual(silver.progress, { current: 4, max: 10 });
  assert.equal(trophyParse.parseTrophies(1, { data: { rgAchievements: [] } }), null);
});

test("parseTrophies awards the platinum when every achievement is earned", () => {
  const set = trophyParse.parseTrophies(7, {
    data: { rgAchievements: [{ strID: "x", strName: "One", flAchieved: 50, bAchieved: true }] },
  });
  assert.equal(set.platinum, true);
  assert.equal(set.tiers.platinum.earned, 1);
  assert.equal(set.items[0].achieved, true);
});

test("trophy stats sum tiers, games and the level curve", () => {
  const a = {
    appid: 1,
    done: 2,
    total: 2,
    platinum: true,
    tiers: { platinum: { total: 1, earned: 1 }, gold: { total: 1, earned: 1 }, silver: { total: 0, earned: 0 }, bronze: { total: 1, earned: 1 } },
    items: [],
  };
  const b = {
    appid: 2,
    done: 1,
    total: 4,
    platinum: false,
    tiers: { platinum: { total: 1, earned: 0 }, gold: { total: 0, earned: 0 }, silver: { total: 1, earned: 1 }, bronze: { total: 3, earned: 0 } },
    items: [],
  };
  const s = trophyStats.summarizeTrophies([a, b, null, undefined, { ...a, total: 0, done: 0 }]);
  assert.equal(s.games, 2);
  assert.equal(s.completedGames, 1);
  assert.equal(s.done, 3);
  assert.equal(s.total, 6);
  assert.equal(s.completion, 0.5);
  assert.deepEqual(s.tiers, { platinum: 1, gold: 1, silver: 1, bronze: 1 });
  assert.equal(s.points, 8 + 4 + 2 + 1);
  assert.deepEqual(s.level, { level: 2, into: 7, need: 12 });
  assert.deepEqual(trophyStats.trophyLevelInfo(0), { level: 1, into: 0, need: 8 });
  assert.deepEqual(trophyStats.trophyLevelInfo(8), { level: 2, into: 0, need: 12 });
  assert.deepEqual(trophyStats.trophyLevelInfo(19), { level: 2, into: 11, need: 12 });
  assert.deepEqual(trophyStats.trophyLevelInfo(20), { level: 3, into: 0, need: 16 });
});

test("formatDuration and formatBytes pick sensible units", () => {
  assert.match(format.formatDuration(45 * 60), /45/);
  assert.match(format.formatDuration(45 * 60), /min/);
  assert.match(format.formatDuration(90 * 60), /1\.5/);
  assert.match(format.formatDuration(2 * 3600), /2/);
  assert.match(format.formatBytes(1024 ** 3), /GB/);
  assert.match(format.formatBytes(15 * 1024 ** 2), /15/);
});

test("cardScrollTop reveals the cards above the 8% footer and never scrolls negative", () => {
  assert.equal(geometry.cardScrollTop(100, 50, 200, 800), 22);
  assert.equal(geometry.cardScrollTop(0, 100, 500, 800), 0);
  // Larger screen footer scales in local px (864 is the Retroid CSS viewport at 125%).
  assert.equal(
    geometry.cardScrollTop(520, 150, 760, 864),
    Math.max(0, 520 + 150 - 760 + 864 * 0.08 + 8),
  );
  // The offset grows monotonically as the scroller gets shorter.
  assert.ok(geometry.cardScrollTop(500, 150, 600, 800) > geometry.cardScrollTop(500, 150, 700, 800));
});

test("every locale has the full English key set and valid functions", () => {
  const dir = path.join(build, "locales");
  const codes = fs.readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => f.slice(0, -3));
  const en = require("../.test-dist/locales/en.js").default;
  const enKeys = Object.keys(en).sort();
  for (const code of codes) {
    const mod = require(path.join(dir, `${code}.js`));
    const dict = mod.default;
    assert.deepEqual(Object.keys(dict).sort(), enKeys, `${code} key set`);
    for (const key of enKeys) {
      assert.equal(typeof dict[key], typeof en[key], `${code}.${key} type`);
      if (typeof en[key] === "function") {
        const out = dict[key](2, "Sample", 3);
        assert.equal(typeof out, "string", `${code}.${key} returns string`);
        assert.ok(out.length > 0, `${code}.${key} non-empty`);
        assert.ok(!out.includes("undefined"), `${code}.${key} has no undefined`);
      } else {
        assert.equal(typeof dict[key], "string", `${code}.${key} string`);
        assert.ok(dict[key].length > 0, `${code}.${key} non-empty`);
      }
    }
  }
});

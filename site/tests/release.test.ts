// Before the release and after it: what settings.ts changes, in really built sites.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { check } from "../lib/check.ts";
import { Refused } from "../lib/refused.ts";
import { readRelease } from "../lib/release.ts";
import { settings } from "../settings.ts";
import { Copy } from "./copy.ts";

const appStore = "https://apps.apple.com/app/id1";
const testflight = "https://testflight.apple.com/join/abc";

const copies: Copy[] = [];
const copy = () => {
  const made = new Copy();
  copies.push(made);
  return made;
};
after(() => copies.forEach((one) => one.remove()));

const APPLE = "In the test version, Apple passes crash reports, usage numbers and your feedback on to us.";

test("before the release there is no link to a store on any page", () => {
  const site = copy();
  site.settings(false, appStore); // Even with a link that is already there.
  site.build();
  const page = site.read("index.html");
  assert.ok(page.includes("App Store: not out yet"));
  for (const name of ["index.html", "privacy.html", "support.html", "404.html"]) {
    assert.doesNotMatch(site.read(name), /class="[^"]*store|apps\.apple|testflight\.apple/, name);
  }
  assert.ok(!page.includes(APPLE));
});

for (const [link, words, told] of [[appStore, "Get it in the App Store", false], [testflight, "Get the test version in TestFlight", true]] as const) {
  test(`after it the link is there, and what it means: ${words}`, () => {
    const site = copy();
    site.release(link);
    const page = site.build().read("index.html");
    assert.ok(page.includes(`href="${link}">${words}</a>`));
    assert.doesNotMatch(page, /not out yet|still building it/i);
    assert.equal(page.includes(APPLE), told, "only a link to TestFlight says what Apple passes on");
  });
}

test("a released site doesn't say that it isn't. PRIVACY.md does today, and this alone stops it", () => {
  const site = copy();
  site.settings(true, appStore);
  site.refuses(/privacy\.html: says “not released yet”/);
});

test("no page of a released site says it in other words either", () => {
  const site = copy();
  site.release(appStore);
  site.build();
  const expected = { texts: ["privacy", "support"], released: true };
  check(site.upload, expected);
  const page = site.read("404.html");
  for (const words of ["still building it", "not out yet", "not released yet", "isn’t released", "isn't released", "being tested",
    "isn’t ready yet", "isn't ready yet"]) {
    site.write("site/upload/404.html", `${page}<p>${words}</p>`);
    assert.throws(() => check(site.upload, expected), new RegExp(`404\\.html: says “${words}”`), words);
  }
});

test("it refuses a release without a real link", () => {
  for (const wrong of ["", "https://example.com/app", "https://apps.apple.com.example.com/app/id1", 'https://apps.apple.com/"onclick']) {
    assert.throws(() => readRelease({ released: true, appStore: wrong }), /isn't a link into Apple's store/, wrong);
  }
  assert.equal(readRelease({ released: true, appStore }).testflight, false);
  assert.equal(readRelease({ released: true, appStore: testflight }).testflight, true);
});

test("it refuses other settings, and takes today's", () => {
  for (const wrong of [{ released: false }, { released: "false", appStore }, { released: false, appStore, x: 1 }]) {
    assert.throws(() => readRelease(wrong), Refused, JSON.stringify(wrong));
  }
  readRelease(settings);
});

// Whether Underlid is out, read from settings.ts and checked.
import { Refused } from "./refused.ts";

export interface Release {
  released: boolean;
  /** The app comes as a test version, so Apple passes crash reports and usage numbers on to us. */
  testflight: boolean;
  appStore: string;
}

const STORE = /^https:\/\/(apps\.apple\.com|testflight\.apple\.com\/join)\/[\w./?=&-]+$/;

export function readRelease(settings: Record<string, unknown>): Release {
  const { released, appStore, ...others } = settings;
  if (typeof released !== "boolean" || typeof appStore !== "string" || Object.keys(others).length) {
    throw new Refused("settings.ts must hold released (true or false) and appStore, and nothing else");
  }
  if (released && !STORE.test(appStore)) throw new Refused("released is true, but appStore in settings.ts isn't a link into Apple's store");
  return { released, testflight: released && appStore.includes("//testflight."), appStore };
}

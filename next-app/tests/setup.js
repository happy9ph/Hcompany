import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
afterEach(() => { cleanup(); document.cookie = "hc_theme=; Max-Age=0; Path=/"; document.documentElement.className = ""; });

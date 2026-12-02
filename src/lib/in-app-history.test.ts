import { describe, expect, it } from "vitest";

import { nextInAppStack } from "./in-app-history";

describe("in-app history", () => {
  it("starts on the page that opened the app", () => {
    const stack = nextInAppStack([], "/usage");

    expect(stack).toEqual(["/usage"]);
    expect(stack.length > 1).toBe(false);
  });

  it("remembers a later page inside the app", () => {
    const opened = nextInAppStack([], "/dashboard");
    const stack = nextInAppStack(opened, "/usage");

    expect(stack).toEqual(["/dashboard", "/usage"]);
    expect(stack.length > 1).toBe(true);
  });

  it("steps back when the user returns to the previous page", () => {
    const opened = nextInAppStack([], "/usage");
    const invites = nextInAppStack(opened, "/invites");
    const stack = nextInAppStack(invites, "/usage");

    expect(stack).toEqual(["/usage"]);
    expect(stack.length > 1).toBe(false);
  });

  it("keeps the earlier page when the user goes back only one step", () => {
    let stack = nextInAppStack([], "/dashboard");
    stack = nextInAppStack(stack, "/usage");
    stack = nextInAppStack(stack, "/invites");
    stack = nextInAppStack(stack, "/usage");

    expect(stack).toEqual(["/dashboard", "/usage"]);
    expect(stack.length > 1).toBe(true);
  });

  it("ignores a repeat of the current page", () => {
    const opened = nextInAppStack([], "/calendar");

    expect(nextInAppStack(opened, "/calendar")).toEqual(["/calendar"]);
  });
});

import { describe, expect, it } from "vitest";

import {
  athleteEventIdFromPath,
  chatThreadHref,
  chatThreadIdFromPath,
  shouldResetNewChatUrl,
  threadIdToRestoreFromNewChat,
  athleteMonthlyReportHref,
  athleteOnboardingHref,
  athleteReportsHref,
  athleteSettingsHref,
  athleteSummarySettingsHref,
  athleteWeeklyReportHref,
  onboardingInterviewHref,
  activeSidebarAthleteId,
  athleteBottomNavHrefs,
  appShellMobileTitle,
  expectsMobileHeaderDetail,
  ACCESS_NAV_LABEL,
  HISTORY_NAV_LABEL,
  isChatPath,
  isGeneralChat,
  isOnboardingChat,
  onboardingHeaderCaption,
  isInvitesPath,
  isAthleteOnboardingPath,
  isOnboardingPath,
  isUsagePath,
  pendingInvitesMenuButtonLabel,
  pendingInvitesNavLabel,
} from "./dashboard-nav";

describe("athleteEventIdFromPath", () => {
  it("reads the event id from the event page", () => {
    expect(athleteEventIdFromPath("/athlete/ath-1/event/event-1")).toBe("event-1");
  });

  it("reads the event id from the media player page", () => {
    expect(athleteEventIdFromPath("/athlete/ath-1/event/event-1/media/media-1")).toBe("event-1");
  });

  it("decodes the event id", () => {
    expect(athleteEventIdFromPath("/athlete/ath-1/event/event%2D1")).toBe("event-1");
  });

  it("returns null outside an event or media route", () => {
    expect(athleteEventIdFromPath("/athlete/ath-1/dashboard")).toBeNull();
    expect(athleteEventIdFromPath("/athlete/ath-1/events")).toBeNull();
    expect(athleteEventIdFromPath("/athlete/ath-1/calendar")).toBeNull();
    expect(athleteEventIdFromPath("/athlete/ath-1/event/event-1/extra")).toBeNull();
  });
});

describe("onboarding interview link", () => {
  it("opens chat with the athlete id", () => {
    expect(onboardingInterviewHref("ath-1")).toBe("/chat?onboardingAthleteId=ath-1");
  });

  it("encodes the athlete id", () => {
    expect(onboardingInterviewHref("ath/1")).toBe("/chat?onboardingAthleteId=ath%2F1");
  });
});

describe("chat nav", () => {
  it("treats /chat as the chat path", () => {
    expect(isChatPath("/chat")).toBe(true);
    expect(isChatPath("/chat/")).toBe(true);
    expect(isChatPath("/chat/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")).toBe(true);
    expect(isChatPath("/dashboard")).toBe(false);
  });

  it("opens a thread page", () => {
    expect(chatThreadHref("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")).toBe(
      "/chat/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );
    expect(chatThreadHref("ath/1")).toBe("/chat/ath%2F1");
    expect(chatThreadIdFromPath("/chat/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")).toBe(
      "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );
    expect(chatThreadIdFromPath("/chat")).toBeNull();
    expect(
      chatThreadIdFromPath("/athlete/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/dashboard"),
    ).toBeNull();
  });

  it("restores a thread page when the new-chat view mounts under a thread URL", () => {
    expect(threadIdToRestoreFromNewChat("/chat/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")).toBe(
      "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );
    expect(threadIdToRestoreFromNewChat("/chat")).toBeNull();
  });

  it("resets the URL to /chat only when the new-chat view is mounted", () => {
    expect(shouldResetNewChatUrl(true, "/chat/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")).toBe(true);
    expect(shouldResetNewChatUrl(false, "/chat/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")).toBe(false);
    expect(shouldResetNewChatUrl(true, "/chat")).toBe(false);
  });

  it("uses Toby as the mobile title", () => {
    expect(appShellMobileTitle("/chat")).toBe("Toby");
    expect(appShellMobileTitle("/chat", "fi")).toBe("Toby");
    expect(appShellMobileTitle("/chat/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")).toBe("Toby");
  });

  it("recognizes the onboarding interview as a separate chat", () => {
    const athleteId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

    expect(isOnboardingChat("/chat", athleteId)).toBe(true);
    expect(isOnboardingChat("/chat/", `  ${athleteId}  `)).toBe(true);
    expect(isOnboardingChat("/chat", [athleteId])).toBe(true);
    expect(isOnboardingChat("/chat", undefined)).toBe(false);
    expect(isOnboardingChat("/chat", null)).toBe(false);
    expect(isOnboardingChat("/chat", "")).toBe(false);
    expect(isOnboardingChat("/chat", "ath-1")).toBe(false);
    expect(isOnboardingChat("/dashboard", athleteId)).toBe(false);
    expect(appShellMobileTitle("/chat")).toBe("Toby");
    expect(isGeneralChat("/chat", null)).toBe(true);
    expect(isGeneralChat("/chat/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", null)).toBe(true);
    expect(isGeneralChat("/chat", athleteId)).toBe(false);
    expect(isGeneralChat("/dashboard", null)).toBe(false);
    expect(activeSidebarAthleteId("/chat", athleteId)).toBe(athleteId);
    expect(activeSidebarAthleteId("/chat", null)).toBeNull();
    expect(activeSidebarAthleteId("/athlete/ath-1/dashboard", athleteId)).toBe("ath-1");
  });

  it("names the athlete in the onboarding caption when that athlete is already loaded", () => {
    const athleteId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

    expect(onboardingHeaderCaption([{ id: athleteId, name: "Lisa" }], athleteId)).toBe(
      "Lisa onboarding",
    );
    expect(onboardingHeaderCaption([{ id: athleteId, name: "Lisa" }], `  ${athleteId}  `)).toBe(
      "Lisa onboarding",
    );
    expect(onboardingHeaderCaption([{ id: athleteId, name: "Lisa" }], [athleteId])).toBe(
      "Lisa onboarding",
    );
    expect(onboardingHeaderCaption([{ id: athleteId, name: "  Lisa  " }], athleteId, "fi")).toBe(
      "Lisa onboarding",
    );
    expect(onboardingHeaderCaption([{ id: athleteId, name: "Lisa" }], "other")).toBe("Onboarding");
    expect(onboardingHeaderCaption([{ id: athleteId, name: "   " }], athleteId)).toBe("Onboarding");
  });
});

describe("usage nav", () => {
  it("treats /usage as the usage path", () => {
    expect(isUsagePath("/usage")).toBe(true);
    expect(isUsagePath("/usage/")).toBe(true);
    expect(isUsagePath("/dashboard")).toBe(false);
  });

  it("uses Usage as the mobile title", () => {
    expect(appShellMobileTitle("/usage")).toBe("Usage");
  });
});

describe("invites nav", () => {
  it("treats /invites as the invites path", () => {
    expect(isInvitesPath("/invites")).toBe(true);
    expect(isInvitesPath("/invites/")).toBe(true);
    expect(isInvitesPath("/dashboard")).toBe(false);
  });

  it("uses Invites as the mobile title", () => {
    expect(appShellMobileTitle("/invites")).toBe("Invites");
  });

  it("adds a pending count to the nav label", () => {
    expect(pendingInvitesNavLabel(0)).toBe("Invites");
    expect(pendingInvitesNavLabel(1)).toBe("Invites, 1 pending");
    expect(pendingInvitesNavLabel(3)).toBe("Invites, 3 pending");
  });

  it("adds a pending count to the mobile menu button label", () => {
    expect(pendingInvitesMenuButtonLabel(0)).toBe("Open menu");
    expect(pendingInvitesMenuButtonLabel(2)).toBe("Open menu, 2 pending");
  });
});

describe("athleteBottomNavHrefs", () => {
  it("keeps the same four destinations", () => {
    expect(athleteBottomNavHrefs("ath-1")).toEqual({
      todayHref: "/athlete/ath-1/dashboard",
      calendarHref: "/athlete/ath-1/calendar",
      reportsHref: "/athlete/ath-1/reports",
      profileHref: "/athlete/ath-1/profile",
    });
  });
});

describe("history nav", () => {
  it("uses History as the mobile title", () => {
    expect(appShellMobileTitle("/athlete/ath-1/events")).toBe(HISTORY_NAV_LABEL);
  });
});

describe("access nav", () => {
  it("uses Access as the mobile title", () => {
    expect(appShellMobileTitle("/athlete/ath-1/access")).toBe(ACCESS_NAV_LABEL);
  });
});

describe("settings nav", () => {
  it("uses Settings as the mobile title", () => {
    expect(athleteSettingsHref("ath-1")).toBe("/athlete/ath-1/settings");
    expect(appShellMobileTitle("/athlete/ath-1/settings")).toBe("Settings");
    expect(appShellMobileTitle("/athlete/ath-1/settings", "fi")).toBe("Asetukset");
  });
});

describe("summary settings nav", () => {
  it("uses Reports as the mobile title", () => {
    expect(athleteSummarySettingsHref("ath-1")).toBe("/athlete/ath-1/summary-settings");
    expect(appShellMobileTitle("/athlete/ath-1/summary-settings")).toBe("Reports");
    expect(appShellMobileTitle("/athlete/ath-1/summary-settings", "fi")).toBe("Raportit");
  });
});

describe("profile nav", () => {
  it("uses Profile as the mobile title", () => {
    expect(appShellMobileTitle("/athlete/ath-1/profile")).toBe("Profile");
    expect(appShellMobileTitle("/athlete/ath-1/profile", "fi")).toBe("Profiili");
  });
});

describe("athlete onboarding nav", () => {
  it("opens the athlete onboarding page", () => {
    expect(athleteOnboardingHref("ath-1")).toBe("/athlete/ath-1/onboarding");
    expect(athleteOnboardingHref("ath/1")).toBe("/athlete/ath%2F1/onboarding");
  });

  it("uses Onboarding as the mobile title", () => {
    expect(appShellMobileTitle("/athlete/ath-1/onboarding")).toBe("Onboarding");
    expect(appShellMobileTitle("/athlete/ath-1/onboarding", "fi")).toBe("Onboarding");
  });

  it("treats the athlete onboarding page separately from add athlete", () => {
    expect(isAthleteOnboardingPath("/athlete/ath-1/onboarding")).toBe(true);
    expect(isAthleteOnboardingPath("/athlete/ath-1/onboarding/")).toBe(true);
    expect(isAthleteOnboardingPath("/onboarding")).toBe(false);
    expect(isAthleteOnboardingPath("/athlete/ath-1/profile")).toBe(false);
  });
});

describe("reports nav", () => {
  it("builds report page hrefs", () => {
    expect(athleteReportsHref("ath-1")).toBe("/athlete/ath-1/reports");
    expect(athleteReportsHref("ath-1", "2026-06-01")).toBe(
      "/athlete/ath-1/reports?month=2026-06-01",
    );
    expect(athleteWeeklyReportHref("ath-1", "2026-10-19")).toBe(
      "/athlete/ath-1/reports/weekly/2026-10-19",
    );
    expect(athleteMonthlyReportHref("ath-1", "2026-02-01")).toBe(
      "/athlete/ath-1/reports/monthly/2026-02-01",
    );
  });

  it("uses Reports as the mobile title", () => {
    expect(appShellMobileTitle("/athlete/ath-1/reports")).toBe("Reports");
    expect(appShellMobileTitle("/athlete/ath-1/reports", "fi")).toBe("Raportit");
    expect(appShellMobileTitle("/athlete/ath-1/reports/weekly/2026-10-19")).toBe("Week 43");
    expect(appShellMobileTitle("/athlete/ath-1/reports/weekly/2026-10-19", "fi")).toBe("Viikko 43");
    expect(appShellMobileTitle("/athlete/ath-1/reports/weekly/2026-08-17", "fi")).toBe("Viikko 34");
    expect(appShellMobileTitle("/athlete/ath-1/reports/monthly/2026-02-01")).toBe("February 2026");
    expect(appShellMobileTitle("/athlete/ath-1/reports/monthly/2026-02-01", "fi")).toBe(
      "Helmikuu 2026",
    );
    expect(expectsMobileHeaderDetail("/athlete/ath-1/reports/weekly/2026-10-19")).toBe(true);
    expect(expectsMobileHeaderDetail("/athlete/ath-1/reports/monthly/2026-02-01")).toBe(true);
    expect(expectsMobileHeaderDetail("/athlete/ath-1/reports")).toBe(false);
  });
});

describe("onboarding nav", () => {
  it("uses Add athlete as the mobile title", () => {
    expect(isOnboardingPath("/onboarding")).toBe(true);
    expect(isOnboardingPath("/onboarding/athlete")).toBe(true);
    expect(isOnboardingPath("/dashboard")).toBe(false);
    expect(appShellMobileTitle("/onboarding")).toBe("Add athlete");
    expect(appShellMobileTitle("/onboarding/athlete")).toBe("Add athlete");
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  acceptInvitation,
  completeAthleteMediaUpload,
  createAthleteInvitation,
  createAthleteMediaUploadIntent,
  createChatThread,
  fetchChatThread,
  fetchChatThreads,
  patchChatThread,
  createEventsBatch,
  deleteAthleteMedia,
  declineInvitation,
  endAthleteAccessGrant,
  fetchAllEvents,
  fetchAthleteAccess,
  fetchAthleteGoals,
  fetchAthleteOnboardingSummary,
  fetchAthleteWeeklySummary,
  createMonthlySummary,
  createWeeklySummary,
  fetchMonthlyJobAndSummary,
  fetchMonthlySummaryMonths,
  fetchAthleteSummarySettings,
  updateAthleteSummarySettings,
  fetchWeeklyJobAndSummary,
  fetchWeeklyJobs,
  regenerateMonthlySummary,
  regenerateWeeklySummary,
  fetchAthleteProfileFields,
  fetchAthletes,
  fetchCurrentAppUser,
  fetchEventTypes,
  fetchEventTypesMetricDefinitions,
  fetchEventAggregate,
  fetchEventItemAggregate,
  fetchEventItemTypes,
  fetchEventItems,
  fetchEventItemTypesChildTypes,
  fetchEventItemTypesMetricDefinitions,
  fetchEvents,
  fetchInvitationInbox,
  fetchLatestChatMessages,
  fetchMonthlyUsage,
  fetchOlderChatMessages,
  fetchSports,
  getAthleteMedia,
  getApiBaseUrl,
  getCurrentAthleteMedia,
  revokeAthleteInvitation,
  submitChatMessage,
  updateAthlete,
  updateAthleteProfileFields,
} from "./api";

describe("api client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("uses the configured API base URL", () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    expect(getApiBaseUrl()).toBe("http://api.test");
  });

  it("fetches the current app user with a bearer token", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "11111111-1111-4111-8111-111111111111",
        email: "parent@example.com",
        name: "Parent User",
        imageUrl: "https://lh3.googleusercontent.com/a/parent",
        role: "user",
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const appUser = await fetchCurrentAppUser("test-token");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api.test/api/auth/me");
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.cache).toBe("no-store");
    expect(new Headers(options.headers).get("Authorization")).toBe("Bearer test-token");
    expect(appUser.email).toBe("parent@example.com");
  });

  it("fetches monthly usage with a bearer token", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        periodStart: "2026-09-01T00:00:00.000Z",
        periodEnd: "2026-10-01T00:00:00.000Z",
        standard: { limitReached: false, percent: 47 },
        assistant: { limitReached: false, percent: 12 },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const usage = await fetchMonthlyUsage("test-token");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api.test/api/usage");
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.cache).toBe("no-store");
    expect(new Headers(options.headers).get("Authorization")).toBe("Bearer test-token");
    expect(usage.standard.percent).toBe(47);
    expect(usage.assistant.percent).toBe(12);
  });

  it("fetches athletes for the logged-in user", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "22222222-2222-4222-8222-222222222222",
            name: "Leo Laine",
          },
        ],
        pagination: { limit: 100, offset: 0, total: 1 },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const athletes = await fetchAthletes("test-token", "en");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api.test/api/athletes?locale=en&limit=100");
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.cache).toBe("no-store");
    expect(new Headers(options.headers).get("Authorization")).toBe("Bearer test-token");
    expect(athletes).toHaveLength(1);
    expect(athletes[0]?.name).toBe("Leo Laine");
  });

  it("updates an athlete profile", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "22222222-2222-4222-8222-222222222222",
        name: "Leo Updated",
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const athlete = await updateAthlete("test-token", "22222222-2222-4222-8222-222222222222", {
      name: "Leo Updated",
      dateOfBirth: "2012-05-14",
      focusSportId: "33333333-3333-4333-8333-333333333333",
    });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://api.test/api/athletes/22222222-2222-4222-8222-222222222222",
    );
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.method).toBe("PATCH");
    expect(options.body).toBe(
      JSON.stringify({
        name: "Leo Updated",
        dateOfBirth: "2012-05-14",
        focusSportId: "33333333-3333-4333-8333-333333333333",
      }),
    );
    expect(new Headers(options.headers).get("Authorization")).toBe("Bearer test-token");
    expect(athlete.name).toBe("Leo Updated");
  });

  it("fetches and updates athlete profile fields", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const positionId = "00000000-0000-4000-8000-000000000801";
    const items = [
      {
        id: positionId,
        sportId: "33333333-3333-4333-8333-333333333333",
        key: "position",
        name: "Pelipaikka",
        description: "Pelipaikka jäällä.",
        valueType: "text",
        options: [{ value: "forward", name: "Hyökkääjä" }],
        sortOrder: 10,
        value: { textValue: "forward", numericValue: null, booleanValue: null },
      },
    ];
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ items }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const listed = await fetchAthleteProfileFields("test-token", athleteId, "fi");

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/profile-fields?locale=fi`,
    );
    expect(listed[0]?.name).toBe("Pelipaikka");

    const saved = await updateAthleteProfileFields("test-token", athleteId, "fi", [
      { profileFieldId: positionId, textValue: "defense" },
      { profileFieldId: "00000000-0000-4000-8000-000000000803", textValue: null },
    ]);

    const options = fetchMock.mock.calls[1]?.[1] as RequestInit;
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/profile-fields?locale=fi`,
    );
    expect(options.method).toBe("PATCH");
    expect(options.body).toBe(
      JSON.stringify({
        values: [
          { profileFieldId: positionId, textValue: "defense" },
          { profileFieldId: "00000000-0000-4000-8000-000000000803", textValue: null },
        ],
      }),
    );
    expect(saved).toEqual(items);
  });

  it("fetches the onboarding summary for the current sport", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const summary = {
      id: "00000000-0000-4000-8000-000000000010",
      sportId: "33333333-3333-4333-8333-333333333333",
      type: "onboarding" as const,
      text: "Plays defense and trains four times a week.",
      updatedAt: "2026-11-18T12:00:00.000Z",
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ summary: null }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ summary }),
      });

    vi.stubGlobal("fetch", fetchMock);

    const empty = await fetchAthleteOnboardingSummary("test-token", athleteId);
    const saved = await fetchAthleteOnboardingSummary("test-token", athleteId);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/summaries?type=onboarding`,
    );
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/summaries?type=onboarding`,
    );
    expect(
      new Headers((fetchMock.mock.calls[0]?.[1] as RequestInit).headers).get("Authorization"),
    ).toBe("Bearer test-token");
    expect(empty).toBeNull();
    expect(saved).toEqual(summary);
  });

  it("fetches the latest weekly report for the current sport", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const summary = {
      id: "00000000-0000-4000-8000-000000000011",
      sportId: "33333333-3333-4333-8333-333333333333",
      type: "weekly" as const,
      periodStart: "2026-10-19",
      periodEnd: "2026-10-26",
      report: {
        whatHappened: "Two practices.",
        effort: { level: "moderate" as const, reason: "Most of the rated time was moderate." },
        goalProgress: [],
        highlights: [],
        concerns: [],
        nextFocus: [],
        dataQuality: "One session had no RPE.",
      },
      goals: [],
      updatedAt: "2026-11-18T12:00:00.000Z",
    };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ summary }),
      }),
    );

    const saved = await fetchAthleteWeeklySummary("test-token", athleteId);

    expect(vi.mocked(fetch).mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/summaries?type=weekly`,
    );
    expect(saved).toEqual(summary);
  });

  it("fetches weekly jobs in a Monday window", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const jobs = [
      {
        id: "00000000-0000-4000-8000-000000000012",
        type: "weekly" as const,
        periodStart: "2026-10-19",
        periodEnd: "2026-10-26",
        status: "done" as const,
        reason: null,
        error: null,
        locale: "en" as const,
        model: "gpt-6-luna",
        attempts: 1,
        regenerationCount: 0,
        createdAt: "2026-12-01T09:00:00.000Z",
        startedAt: "2026-12-01T09:00:00.000Z",
        finishedAt: "2026-12-01T09:00:02.000Z",
      },
    ];
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ jobs }),
      }),
    );

    const listed = await fetchWeeklyJobs("test-token", athleteId, "2026-10-12", "2026-11-02");

    expect(vi.mocked(fetch).mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/summaries/weekly?from=2026-10-12&to=2026-11-02`,
    );
    expect(listed).toEqual(jobs);
  });

  it("fetches one week's job and summary", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const payload = { job: null, summary: null };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => payload,
      }),
    );

    const read = await fetchWeeklyJobAndSummary("test-token", athleteId, "2026-10-19");

    expect(vi.mocked(fetch).mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/summaries/weekly/2026-10-19`,
    );
    expect(read).toEqual(payload);
  });

  it("reads and updates athlete summary settings", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const settings = {
      summariesEnabled: true,
      timeZone: "Europe/Helsinki",
      summaryLocale: "fi" as const,
      summaryTier: "premium" as const,
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => settings,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => settings,
      });
    vi.stubGlobal("fetch", fetchMock);

    await fetchAthleteSummarySettings("test-token", athleteId);
    await updateAthleteSummarySettings("test-token", athleteId, settings);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/summary-settings`,
    );
    const update = fetchMock.mock.calls[1]?.[1] as RequestInit;
    expect(update.method).toBe("PATCH");
    expect(JSON.parse(String(update.body))).toEqual(settings);
    expect(JSON.parse(String(update.body))).not.toHaveProperty("summaryUsageUserId");
  });

  it("creates and regenerates a weekly report", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const payload = { job: null, summary: null };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => payload,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => payload,
      });
    vi.stubGlobal("fetch", fetchMock);

    const body = { weekStart: "2026-10-19", timeZone: "Europe/Helsinki", locale: "fi" as const };
    await createWeeklySummary("test-token", athleteId, body);
    await regenerateWeeklySummary("test-token", athleteId, body);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/summaries/weekly`,
    );
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: "POST" });
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/summaries/weekly/regenerate`,
    );
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual(body);
  });

  it("lists one month and creates or regenerates its summary", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ months: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ job: null, summary: null }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ job: null, summary: null }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ job: null, summary: null }),
      });
    vi.stubGlobal("fetch", fetchMock);

    const body = { monthStart: "2026-02-01", timeZone: "Europe/Helsinki", locale: "fi" as const };
    await fetchMonthlySummaryMonths(
      "test-token",
      athleteId,
      "2026-02-01",
      "2026-03-01",
      "Europe/Helsinki",
    );
    await fetchMonthlyJobAndSummary("test-token", athleteId, "2026-02-01", "Europe/Helsinki");
    await createMonthlySummary("test-token", athleteId, body);
    await regenerateMonthlySummary("test-token", athleteId, body);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/summaries/months?from=2026-02-01&to=2026-03-01&timeZone=Europe%2FHelsinki`,
    );
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/summaries/monthly/2026-02-01?timeZone=Europe%2FHelsinki`,
    );
    expect(fetchMock.mock.calls[2]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/summaries/monthly`,
    );
    expect(fetchMock.mock.calls[3]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/summaries/monthly/regenerate`,
    );
    expect(JSON.parse(String(fetchMock.mock.calls[2]?.[1]?.body))).toEqual(body);
  });

  it("fetches the current goals", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const goals = [
      {
        id: "00000000-0000-4000-8000-000000000020",
        goalType: "near" as const,
        title: null,
        description: "Improve backward skating",
      },
      {
        id: "00000000-0000-4000-8000-000000000021",
        goalType: "season" as const,
        title: "U16",
        description: "Make the U16 team",
      },
    ];
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ goals }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const saved = await fetchAthleteGoals("test-token", athleteId);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(`http://api.test/api/athletes/${athleteId}/goals`);
    expect(
      new Headers((fetchMock.mock.calls[0]?.[1] as RequestInit).headers).get("Authorization"),
    ).toBe("Bearer test-token");
    expect(saved).toEqual(goals);
  });

  it("fetches the invitation inbox with a bearer token", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
            athleteId: "22222222-2222-4222-8222-222222222222",
            invitedEmail: "parent@example.com",
            role: "parent",
            status: "pending",
            expiresAt: "2026-10-18T12:00:00.000Z",
            createdAt: "2026-09-18T12:00:00.000Z",
            invitedBy: {
              id: "11111111-1111-4111-8111-111111111111",
              email: "other@example.com",
              name: "Other Parent",
            },
            athlete: {
              id: "22222222-2222-4222-8222-222222222222",
              name: "Leo Laine",
            },
          },
        ],
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const invitations = await fetchInvitationInbox("test-token");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api.test/api/invitations");
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.cache).toBe("no-store");
    expect(new Headers(options.headers).get("Authorization")).toBe("Bearer test-token");
    expect(invitations).toHaveLength(1);
    expect(invitations[0]?.athlete.name).toBe("Leo Laine");
  });

  it("accepts an invitation", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        invitation: {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          athleteId: "22222222-2222-4222-8222-222222222222",
          invitedEmail: "parent@example.com",
          role: "parent",
          status: "accepted",
          expiresAt: "2026-10-18T12:00:00.000Z",
          createdAt: "2026-09-18T12:00:00.000Z",
          invitedBy: {
            id: "11111111-1111-4111-8111-111111111111",
            email: "other@example.com",
            name: "Other Parent",
          },
          athlete: {
            id: "22222222-2222-4222-8222-222222222222",
            name: "Leo Laine",
          },
        },
        access: {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
          athleteId: "22222222-2222-4222-8222-222222222222",
          role: "parent",
          createdAt: "2026-09-18T12:00:00.000Z",
        },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const result = await acceptInvitation("test-token", "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://api.test/api/invitations/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/accept",
    );
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.method).toBe("POST");
    expect(result.access.athleteId).toBe("22222222-2222-4222-8222-222222222222");
  });

  it("declines an invitation", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        athleteId: "22222222-2222-4222-8222-222222222222",
        invitedEmail: "parent@example.com",
        role: "parent",
        status: "declined",
        expiresAt: "2026-10-18T12:00:00.000Z",
        createdAt: "2026-09-18T12:00:00.000Z",
        invitedBy: {
          id: "11111111-1111-4111-8111-111111111111",
          email: "other@example.com",
          name: "Other Parent",
        },
        athlete: {
          id: "22222222-2222-4222-8222-222222222222",
          name: "Leo Laine",
        },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const invitation = await declineInvitation(
      "test-token",
      "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://api.test/api/invitations/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/decline",
    );
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.method).toBe("POST");
    expect(invitation.status).toBe("declined");
  });

  it("fetches athlete access for a parent", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        members: [
          {
            id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
            role: "parent",
            invitationId: null,
            createdAt: "2026-09-18T12:00:00.000Z",
            user: {
              id: "11111111-1111-4111-8111-111111111111",
              email: "parent@example.com",
              name: "Parent User",
            },
          },
        ],
        invitations: [],
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const access = await fetchAthleteAccess("test-token", "22222222-2222-4222-8222-222222222222");

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://api.test/api/athletes/22222222-2222-4222-8222-222222222222/access",
    );
    expect(access.members).toHaveLength(1);
    expect(access.invitations).toEqual([]);
  });

  it("creates an athlete invitation", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        athleteId: "22222222-2222-4222-8222-222222222222",
        invitedEmail: "other@example.com",
        role: "parent",
        status: "pending",
        expiresAt: "2026-10-18T12:00:00.000Z",
        createdAt: "2026-09-18T12:00:00.000Z",
        invitedBy: {
          id: "11111111-1111-4111-8111-111111111111",
          email: "parent@example.com",
          name: "Parent User",
        },
        athlete: {
          id: "22222222-2222-4222-8222-222222222222",
          name: "Leo Laine",
        },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const invitation = await createAthleteInvitation(
      "test-token",
      "22222222-2222-4222-8222-222222222222",
      { email: "other@example.com", role: "parent" },
    );

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://api.test/api/athletes/22222222-2222-4222-8222-222222222222/invitations",
    );
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.method).toBe("POST");
    expect(JSON.parse(String(options.body))).toEqual({
      email: "other@example.com",
      role: "parent",
    });
    expect(invitation.invitedEmail).toBe("other@example.com");
  });

  it("revokes an athlete invitation", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
    });

    vi.stubGlobal("fetch", fetchMock);

    await revokeAthleteInvitation(
      "test-token",
      "22222222-2222-4222-8222-222222222222",
      "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://api.test/api/athletes/22222222-2222-4222-8222-222222222222/invitations/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.method).toBe("DELETE");
  });

  it("ends an athlete access grant", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
    });

    vi.stubGlobal("fetch", fetchMock);

    await endAthleteAccessGrant(
      "test-token",
      "22222222-2222-4222-8222-222222222222",
      "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    );

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://api.test/api/athletes/22222222-2222-4222-8222-222222222222/access/cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    );
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.method).toBe("DELETE");
  });

  it("fetches public sports", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "55555555-5555-4555-8555-555555555555",
            slug: "hockey",
            name: "Hockey",
            active: true,
            createdAt: "2026-07-25T12:00:00.000Z",
            updatedAt: "2026-07-25T12:00:00.000Z",
          },
        ],
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const sports = await fetchSports("en");

    expect(fetchMock).toHaveBeenCalledWith("http://api.test/api/sports?locale=en", {
      cache: "no-store",
    });
    expect(sports).not.toBeNull();
    expect(sports).toHaveLength(1);
    expect(sports?.[0]?.slug).toBe("hockey");
  });

  it("fetches sports with the requested locale", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ items: [] }),
    });

    vi.stubGlobal("fetch", fetchMock);

    await fetchSports("fi");

    expect(fetchMock).toHaveBeenCalledWith("http://api.test/api/sports?locale=fi", {
      cache: "no-store",
    });
  });

  it("returns null when sports fetch fails", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockRejectedValue(new Error("Network error"));

    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchSports("en")).resolves.toBeNull();
  });

  it("fetches public event types, optionally filtered by sport", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "33333333-3333-4333-8333-333333333333",
            name: "Ice practice",
            slug: "ice_practice",
          },
        ],
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const sportId = "44444444-4444-4444-8444-444444444444";
    const eventTypes = await fetchEventTypes("en", sportId);

    expect(fetchMock).toHaveBeenCalledWith(
      `http://api.test/api/event-types?locale=en&sportId=${sportId}`,
      {
        next: {
          revalidate: 3600,
          tags: ["event-types"],
        },
      },
    );
    expect(eventTypes).toHaveLength(1);
    expect(eventTypes[0]?.name).toBe("Ice practice");
  });

  it("fetches event type metric mappings for a sport", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "55555555-5555-4555-8555-555555555555",
            eventTypeId: "33333333-3333-4333-8333-333333333333",
            metricDefinitionId: "66666666-6666-4666-8666-666666666666",
            required: false,
            sortOrder: 10,
            metricDefinition: {
              id: "66666666-6666-4666-8666-666666666666",
              key: "shot_count",
              name: "Shot count",
              valueType: "number",
            },
          },
        ],
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const sportId = "44444444-4444-4444-8444-444444444444";
    const mappings = await fetchEventTypesMetricDefinitions("en", sportId);

    expect(fetchMock).toHaveBeenCalledWith(
      `http://api.test/api/event-types/metric-definitions?locale=en&sportId=${sportId}`,
      {
        next: {
          revalidate: 3600,
          tags: ["event-types"],
        },
      },
    );
    expect(mappings).toHaveLength(1);
    expect(mappings[0]?.metricDefinition.key).toBe("shot_count");
  });

  it("fetches all events in a range across paginated responses", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: Array.from({ length: 100 }, (_, index) => ({ id: `event-${index + 1}` })),
          pagination: { limit: 100, offset: 0, total: 101 },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: [{ id: "event-101" }],
          pagination: { limit: 100, offset: 100, total: 101 },
        }),
      });

    vi.stubGlobal("fetch", fetchMock);

    const events = await fetchAllEvents("test-token", athleteId, {
      startedAtFrom: "2026-08-01T00:00:00.000Z",
      startedAtTo: "2026-09-01T00:00:00.000Z",
      include: "metrics",
      locale: "en",
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/events?locale=en&limit=100&offset=0&startedAtFrom=2026-08-01T00%3A00%3A00.000Z&startedAtTo=2026-09-01T00%3A00%3A00.000Z&include=metrics`,
    );
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/events?locale=en&limit=100&offset=100&startedAtFrom=2026-08-01T00%3A00%3A00.000Z&startedAtTo=2026-09-01T00%3A00%3A00.000Z&include=metrics`,
    );
    expect(events).toHaveLength(101);
  });

  it("fetches events with repeated event type ids", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [],
        pagination: { limit: 10, offset: 0, total: 0 },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    await fetchEvents("test-token", athleteId, {
      limit: 10,
      offset: 0,
      eventTypeIds: [
        "00000000-0000-4000-8000-000000000201",
        "00000000-0000-4000-8000-000000000209",
      ],
      locale: "en",
    });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/events?locale=en&limit=10&offset=0&eventTypeIds=00000000-0000-4000-8000-000000000201&eventTypeIds=00000000-0000-4000-8000-000000000209`,
    );
  });

  it("fetches events with repeated categories", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [],
        pagination: { limit: 10, offset: 0, total: 0 },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    await fetchEvents("test-token", athleteId, {
      limit: 10,
      offset: 0,
      categories: ["training", "competition"],
      locale: "en",
    });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/events?locale=en&limit=10&offset=0&categories=training&categories=competition`,
    );
  });

  it("fetches an event aggregate with repeated filters", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        athleteId,
        aggregation: "metric",
        metricDefinitionId: "00000000-0000-4000-8000-000000000402",
        canonicalUnit: "goals",
        total: 4,
        matchingEventCount: 3,
        eventsWithValue: 2,
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchEventAggregate("test-token", athleteId, {
      startedAtFrom: "2026-08-01T00:00:00.000Z",
      startedAtTo: "2026-09-01T00:00:00.000Z",
      aggregation: "metric",
      eventTypeIds: [
        "00000000-0000-4000-8000-000000000201",
        "00000000-0000-4000-8000-000000000209",
      ],
      categories: ["competition"],
      metricDefinitionId: "00000000-0000-4000-8000-000000000402",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/events/aggregate?startedAtFrom=2026-08-01T00%3A00%3A00.000Z&startedAtTo=2026-09-01T00%3A00%3A00.000Z&aggregation=metric&eventTypeIds=00000000-0000-4000-8000-000000000201&eventTypeIds=00000000-0000-4000-8000-000000000209&categories=competition&metricDefinitionId=00000000-0000-4000-8000-000000000402`,
    );
    expect(result.total).toBe(4);
    expect(result.eventsWithValue).toBe(2);
  });

  it("fetches public event item types, optionally filtered by sport", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "00000000-0000-4000-8000-000000000605",
            sportId: null,
            slug: "warm_up",
            name: "Warm-up",
            active: true,
          },
        ],
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const sportId = "44444444-4444-4444-8444-444444444444";
    const itemTypes = await fetchEventItemTypes("en", sportId);

    expect(fetchMock).toHaveBeenCalledWith(
      `http://api.test/api/event-item-types?locale=en&sportId=${sportId}`,
      {
        next: {
          revalidate: 3600,
          tags: ["event-types"],
        },
      },
    );
    expect(itemTypes).toHaveLength(1);
    expect(itemTypes[0]?.slug).toBe("warm_up");
  });

  it("fetches public item type metric mappings, optionally filtered by sport", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "55555555-5555-4555-8555-555555555555",
            eventItemTypeId: "00000000-0000-4000-8000-000000000602",
            metricDefinitionId: "00000000-0000-4000-8000-000000000417",
            required: false,
            sortOrder: 10,
            metricDefinition: {
              id: "00000000-0000-4000-8000-000000000417",
              key: "rep_count",
              name: "Rep count",
              valueType: "number",
            },
          },
        ],
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const sportId = "44444444-4444-4444-8444-444444444444";
    const mappings = await fetchEventItemTypesMetricDefinitions("en", sportId);

    expect(fetchMock).toHaveBeenCalledWith(
      `http://api.test/api/event-item-types/metric-definitions?locale=en&sportId=${sportId}`,
      {
        next: {
          revalidate: 3600,
          tags: ["event-types"],
        },
      },
    );
    expect(mappings).toHaveLength(1);
    expect(mappings[0]?.metricDefinition.key).toBe("rep_count");
  });

  it("fetches public item type child mappings, optionally filtered by sport", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "77777777-7777-4777-8777-777777777777",
            parentEventItemTypeId: "00000000-0000-4000-8000-000000000601",
            childEventItemTypeId: "00000000-0000-4000-8000-000000000602",
            sortOrder: 10,
          },
        ],
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const sportId = "44444444-4444-4444-8444-444444444444";
    const childTypes = await fetchEventItemTypesChildTypes("en", sportId);

    expect(fetchMock).toHaveBeenCalledWith(
      `http://api.test/api/event-item-types/child-types?locale=en&sportId=${sportId}`,
      {
        next: {
          revalidate: 3600,
          tags: ["event-types"],
        },
      },
    );
    expect(childTypes).toHaveLength(1);
    expect(childTypes[0]?.childEventItemTypeId).toBe("00000000-0000-4000-8000-000000000602");
  });

  it("fetches an event item aggregate with repeated filters", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const eventItemTypeId = "00000000-0000-4000-8000-000000000605";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        athleteId,
        aggregation: "durationSeconds",
        eventItemTypeId,
        canonicalUnit: "s",
        total: 1080,
        matchingItemCount: 3,
        itemsWithValue: 2,
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchEventItemAggregate("test-token", athleteId, {
      startedAtFrom: "2026-08-01T00:00:00.000Z",
      startedAtTo: "2026-09-01T00:00:00.000Z",
      eventItemTypeId,
      aggregation: "durationSeconds",
      eventTypeIds: [
        "00000000-0000-4000-8000-000000000201",
        "00000000-0000-4000-8000-000000000209",
      ],
      categories: ["training"],
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/event-items/aggregate?startedAtFrom=2026-08-01T00%3A00%3A00.000Z&startedAtTo=2026-09-01T00%3A00%3A00.000Z&eventItemTypeId=${eventItemTypeId}&aggregation=durationSeconds&eventTypeIds=00000000-0000-4000-8000-000000000201&eventTypeIds=00000000-0000-4000-8000-000000000209&categories=training`,
    );
    expect(result.total).toBe(1080);
    expect(result.itemsWithValue).toBe(2);
  });

  it("fetches an event item aggregate with a label", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const eventItemTypeId = "00000000-0000-4000-8000-000000000601";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        athleteId,
        aggregation: "count",
        eventItemTypeId,
        canonicalUnit: null,
        total: 2,
        matchingItemCount: 2,
        itemsWithValue: 2,
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchEventItemAggregate("test-token", athleteId, {
      startedAtFrom: "2026-08-01T00:00:00.000Z",
      startedAtTo: "2026-09-01T00:00:00.000Z",
      eventItemTypeId,
      aggregation: "count",
      label: "Back squat",
    });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/event-items/aggregate?startedAtFrom=2026-08-01T00%3A00%3A00.000Z&startedAtTo=2026-09-01T00%3A00%3A00.000Z&eventItemTypeId=${eventItemTypeId}&aggregation=count&label=Back+squat`,
    );
    expect(result.total).toBe(2);
  });

  it("fetches an event item aggregate with a metric definition id", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const eventItemTypeId = "00000000-0000-4000-8000-000000000601";
    const metricDefinitionId = "00000000-0000-4000-8000-000000000417";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        athleteId,
        aggregation: "metric",
        eventItemTypeId,
        metricDefinitionId,
        canonicalUnit: "reps",
        total: 14,
        matchingItemCount: 2,
        itemsWithValue: 1,
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchEventItemAggregate("test-token", athleteId, {
      startedAtFrom: "2026-08-01T00:00:00.000Z",
      startedAtTo: "2026-09-01T00:00:00.000Z",
      eventItemTypeId,
      aggregation: "metric",
      label: "Back squat",
      metricDefinitionId,
    });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/event-items/aggregate?startedAtFrom=2026-08-01T00%3A00%3A00.000Z&startedAtTo=2026-09-01T00%3A00%3A00.000Z&eventItemTypeId=${eventItemTypeId}&aggregation=metric&label=Back+squat&metricDefinitionId=${metricDefinitionId}`,
    );
    expect(result.total).toBe(14);
    expect(result.metricDefinitionId).toBe(metricDefinitionId);
  });

  it("fetches matching event items", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const eventItemTypeId = "00000000-0000-4000-8000-000000000605";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [{ id: "item-1", label: "Treadmill" }],
        pagination: { limit: 10, offset: 0, total: 1 },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchEventItems("test-token", athleteId, {
      startedAtFrom: "2026-08-01T00:00:00.000Z",
      startedAtTo: "2026-09-01T00:00:00.000Z",
      eventItemTypeId,
      limit: 10,
      offset: 0,
      eventTypeIds: ["00000000-0000-4000-8000-000000000201"],
      categories: ["training"],
      label: "Treadmill",
      locale: "en",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/event-items?startedAtFrom=2026-08-01T00%3A00%3A00.000Z&startedAtTo=2026-09-01T00%3A00%3A00.000Z&eventItemTypeId=${eventItemTypeId}&limit=10&offset=0&eventTypeIds=00000000-0000-4000-8000-000000000201&categories=training&label=Treadmill&locale=en`,
    );
    expect(result.pagination.total).toBe(1);
    expect(result.items[0]?.label).toBe("Treadmill");
  });

  it("creates events in batch", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "22222222-2222-4222-8222-222222222222";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [{ id: "event-1" }, { id: "event-2" }],
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const result = await createEventsBatch("test-token", athleteId, {
      events: [
        {
          eventTypeId: "33333333-3333-4333-8333-333333333333",
          startedAt: "2026-08-15T08:00:00.000Z",
          source: "form",
        },
        {
          eventTypeId: "33333333-3333-4333-8333-333333333333",
          startedAt: "2026-08-15T18:00:00.000Z",
          source: "form",
        },
      ],
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/events/batch`,
    );
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.method).toBe("POST");
    expect(options.cache).toBe("no-store");
    expect(new Headers(options.headers).get("Authorization")).toBe("Bearer test-token");
    expect(JSON.parse(String(options.body))).toEqual({
      events: [
        {
          eventTypeId: "33333333-3333-4333-8333-333333333333",
          startedAt: "2026-08-15T08:00:00.000Z",
          source: "form",
        },
        {
          eventTypeId: "33333333-3333-4333-8333-333333333333",
          startedAt: "2026-08-15T18:00:00.000Z",
          source: "form",
        },
      ],
    });
    expect(result.items).toHaveLength(2);
  });

  it("creates a general chat thread", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        kind: "general",
        scopeId: null,
        title: null,
        lastMessageAt: "2026-09-01T12:00:00.000Z",
        archivedAt: null,
        createdAt: "2026-09-01T12:00:00.000Z",
        updatedAt: "2026-09-01T12:00:00.000Z",
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const thread = await createChatThread("test-token", { kind: "general" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api.test/api/chat/threads");
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.method).toBe("POST");
    expect(options.cache).toBe("no-store");
    expect(new Headers(options.headers).get("Authorization")).toBe("Bearer test-token");
    expect(JSON.parse(String(options.body))).toEqual({ kind: "general" });
    expect(thread.id).toBe("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
    expect(thread.kind).toBe("general");
  });

  it("creates an event chat thread", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const eventId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        kind: "event",
        scopeId: eventId,
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    await createChatThread("test-token", { kind: "event", scopeId: eventId });

    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(options.body))).toEqual({ kind: "event", scopeId: eventId });
  });

  it("creates an onboarding chat thread", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const athleteId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        kind: "onboarding",
        scopeId: athleteId,
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    await createChatThread("test-token", { kind: "onboarding", scopeId: athleteId });

    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(options.body))).toEqual({ kind: "onboarding", scopeId: athleteId });
  });

  it("lists active chat threads", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [{ id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", title: "Lisa had ice practice" }],
        pagination: { limit: 5, total: 1, hasMore: false },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchChatThreads("test-token");

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://api.test/api/chat/threads?limit=5&archived=false",
    );
    expect(result.items[0]?.title).toBe("Lisa had ice practice");
  });

  it("lists older chat threads with a before cursor", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const before = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [],
        pagination: { limit: 5, total: 6, hasMore: false },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    await fetchChatThreads("test-token", { before });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/chat/threads?limit=5&archived=false&before=${before}`,
    );
  });

  it("lists archived chat threads", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [],
        pagination: { limit: 5, total: 0, hasMore: false },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    await fetchChatThreads("test-token", { archived: true });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://api.test/api/chat/threads?limit=5&archived=true",
    );
  });

  it("archives a chat thread", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const threadId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: threadId,
        kind: "general",
        archivedAt: "2026-09-02T12:00:00.000Z",
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const thread = await patchChatThread("test-token", threadId, { archived: true });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(`http://api.test/api/chat/threads/${threadId}`);
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(String(options.body))).toEqual({ archived: true });
    expect(thread.archivedAt).toBe("2026-09-02T12:00:00.000Z");
  });

  it("fetches one chat thread", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const threadId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: threadId,
        kind: "general",
        scopeId: null,
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const thread = await fetchChatThread("test-token", threadId);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(`http://api.test/api/chat/threads/${threadId}`);
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.cache).toBe("no-store");
    expect(thread.id).toBe(threadId);
  });

  it("fetches chat messages", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const threadId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [{ id: "msg-1" }],
        pagination: { limit: 20, total: 1, hasMore: false },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchLatestChatMessages("test-token", threadId);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/chat/threads/${threadId}/messages?limit=20`,
    );
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.cache).toBe("no-store");
    expect(result.items[0]?.id).toBe("msg-1");
  });

  it("fetches older chat messages with a before cursor", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const threadId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const before = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [{ id: "msg-0" }],
        pagination: { limit: 20, total: 21, hasMore: false },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchOlderChatMessages("test-token", threadId, before);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/chat/threads/${threadId}/messages?limit=20&before=${before}`,
    );
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.cache).toBe("no-store");
    expect(result.items[0]?.id).toBe("msg-0");
  });

  it("fetches the latest chat messages without a before cursor", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const threadId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [{ id: "msg-latest" }],
        pagination: { limit: 20, total: 1, hasMore: false },
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchOlderChatMessages("test-token", threadId);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/chat/threads/${threadId}/messages?limit=20`,
    );
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.cache).toBe("no-store");
    expect(result.items[0]?.id).toBe("msg-latest");
  });

  it("submits a chat message with timezone", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const threadId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        id: "run-1",
        chatThreadId: threadId,
        status: "completed",
        failureCode: null,
        failureMessage: null,
        userMessage: { id: "msg-1", role: "user", content: "Lisa has ice practice." },
        assistantMessage: { id: "msg-2", role: "assistant", content: "Logged." },
        toolCalls: [],
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const body = {
      content: "Lisa has ice practice.",
      clientRequestId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      timeZone: "Europe/Helsinki",
      locale: "en" as const,
    };
    const run = await submitChatMessage("test-token", threadId, body);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/chat/threads/${threadId}/messages`,
    );
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(options.method).toBe("POST");
    expect(JSON.parse(String(options.body))).toEqual(body);
    expect(run.status).toBe("completed");
  });

  it("submits a chat message without event or onboarding scope fields", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");

    const threadId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        id: "run-2",
        chatThreadId: threadId,
        status: "completed",
        failureCode: null,
        failureMessage: null,
        userMessage: { id: "msg-1", role: "user", content: "Move this to 6pm." },
        assistantMessage: { id: "msg-2", role: "assistant", content: "Moved it." },
        toolCalls: [],
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const body = {
      content: "Move this to 6pm.",
      clientRequestId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      timeZone: "Europe/Helsinki",
      locale: "fi" as const,
    };
    await submitChatMessage("test-token", threadId, body);

    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual(body);
  });

  it("throws when the API responds with an error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => {
          throw new Error("no body");
        },
      }),
    );

    await expect(fetchCurrentAppUser("bad-token")).rejects.toThrow(
      "API request failed with status 401",
    );
  });

  it("fetches the current athlete media row", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");
    const athleteId = "11111111-1111-4111-8111-111111111111";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "22222222-2222-4222-8222-222222222222",
        slot: "profile",
        status: "ready",
        contentUrl: `/api/athletes/${athleteId}/media/22222222-2222-4222-8222-222222222222/content`,
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await getCurrentAthleteMedia("test-token", athleteId, "profile");

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/media?slot=profile`,
    );
    expect(result.status).toBe("ready");
  });

  it("fetches one athlete media row", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");
    const athleteId = "11111111-1111-4111-8111-111111111111";
    const mediaId = "22222222-2222-4222-8222-222222222222";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: mediaId, status: "processing" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await getAthleteMedia("test-token", athleteId, mediaId);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/media/${mediaId}`,
    );
  });

  it("creates an athlete media upload intent", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");
    const athleteId = "11111111-1111-4111-8111-111111111111";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: "media-1", uploadUrl: "https://storage.test/put" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await createAthleteMediaUploadIntent("test-token", athleteId, {
      slot: "profile",
      kind: "image",
      declaredMimeType: "image/jpeg",
      declaredByteSize: 2048,
      originalFilename: "portrait.jpg",
    });

    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/media/upload-intents`,
    );
    expect(options.method).toBe("POST");
    expect(JSON.parse(String(options.body))).toEqual({
      slot: "profile",
      kind: "image",
      declaredMimeType: "image/jpeg",
      declaredByteSize: 2048,
      originalFilename: "portrait.jpg",
    });
  });

  it("completes and deletes athlete media", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");
    const athleteId = "11111111-1111-4111-8111-111111111111";
    const mediaId = "22222222-2222-4222-8222-222222222222";
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: mediaId, status: "queued" }) })
      .mockResolvedValueOnce({ ok: true, status: 204 });
    vi.stubGlobal("fetch", fetchMock);

    await completeAthleteMediaUpload("test-token", athleteId, mediaId);
    await deleteAthleteMedia("test-token", athleteId, mediaId);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/media/${mediaId}/complete-upload`,
    );
    expect((fetchMock.mock.calls[0]?.[1] as RequestInit).method).toBe("POST");
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      `http://api.test/api/athletes/${athleteId}/media/${mediaId}`,
    );
    expect((fetchMock.mock.calls[1]?.[1] as RequestInit).method).toBe("DELETE");
  });
});

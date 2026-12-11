import { CHAT_MESSAGES_PAGE_SIZE } from "./constants";
import type { AppLocale } from "./locale";
import type {
  AcceptAthleteInvitationResponse,
  Athlete,
  AthleteAccessListResponse,
  AthleteAccessRole,
  AthleteGoal,
  AthleteInvitation,
  AthleteInvitationInboxResponse,
  AthleteListResponse,
  AthleteOnboardingSummary,
  AthleteSummarySettings,
  AthleteSummaryTier,
  AthleteWeeklySummary,
  MonthlyJobAndSummary,
  MonthlySummaryListItem,
  WeeklyJobAndSummary,
  WeeklyReportJob,
  AthleteProfileField,
  AthleteProfileFieldUpdate,
  ChatMessageListResponse,
  ChatThread,
  ChatRun,
  Event,
  AthleteStreak,
  EventAggregate,
  EventAggregateKind,
  EventCategory,
  EventIntensity,
  EventListResponse,
  EventItemAggregate,
  EventItemAggregateKind,
  EventItemListResponse,
  EventItemType,
  EventItemTypeChildType,
  EventItemTypeMetricDefinition,
  AthleteMediaItem,
  AthleteMediaSlot,
  AthleteMediaUploadIntentResponse,
  EventMediaItem,
  EventMediaListResponse,
  EventType,
  EventTypeItemType,
  EventTypeMetricDefinition,
  MediaKind,
  MediaReadUrlResponse,
  MediaUploadIntentResponse,
  MonthlyUsage,
  Sport,
  SportStats,
  UserRole,
} from "./types";
import {
  athleteEventsCacheTag,
  chatMessagesCacheTag,
  eventCacheTag,
  EVENT_TYPES_CACHE_TAG,
} from "./cache-tags";

/** Event types are admin config; busted on admin writes via EVENT_TYPES_CACHE_TAG. */
const EVENT_TYPES_REVALIDATE_SECONDS = 60 * 60;

function catalogQuery(locale: AppLocale, extra?: Record<string, string | undefined>): string {
  const params = new URLSearchParams({ locale });

  for (const [key, value] of Object.entries(extra ?? {})) {
    if (value) {
      params.set(key, value);
    }
  }

  return `?${params.toString()}`;
}

export type AppUser = {
  id: string;
  email: string;
  name: string | null;
  imageUrl: string | null;
  role: UserRole;
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly apiError?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function getApiBaseUrl(): string {
  // Next.js inlines NEXT_PUBLIC_* only as process.env.NAME, not brackets (TS4111).
  // @ts-expect-error TS4111
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
}

async function parseApiError(response: Response): Promise<ApiError> {
  let apiError: string | undefined;

  try {
    const body = (await response.json()) as { error?: string };
    apiError = body.error;
  } catch {
    // ignore non-json error bodies
  }

  return new ApiError(
    apiError ?? `API request failed with status ${response.status}`,
    response.status,
    apiError,
  );
}

async function apiFetch<T>(token: string, path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export async function fetchCurrentAppUser(token: string): Promise<AppUser> {
  return apiFetch<AppUser>(token, "/api/auth/me");
}

export async function fetchAthleteStreak(
  token: string,
  athleteId: string,
  timeZone: string,
): Promise<AthleteStreak> {
  const params = new URLSearchParams({ timeZone });

  return apiFetch<AthleteStreak>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/streak?${params.toString()}`,
  );
}

export async function fetchMonthlyUsage(token: string): Promise<MonthlyUsage> {
  return apiFetch<MonthlyUsage>(token, "/api/usage");
}

export async function fetchAthletes(token: string, locale: AppLocale): Promise<Athlete[]> {
  const result = await apiFetch<AthleteListResponse>(
    token,
    `/api/athletes${catalogQuery(locale, { limit: "100" })}`,
  );
  return result.items;
}

export async function fetchInvitationInbox(token: string): Promise<AthleteInvitation[]> {
  const result = await apiFetch<AthleteInvitationInboxResponse>(token, "/api/invitations");
  return result.items;
}

export async function acceptInvitation(
  token: string,
  invitationId: string,
): Promise<AcceptAthleteInvitationResponse> {
  return apiFetch<AcceptAthleteInvitationResponse>(
    token,
    `/api/invitations/${encodeURIComponent(invitationId)}/accept`,
    { method: "POST" },
  );
}

export async function declineInvitation(
  token: string,
  invitationId: string,
): Promise<AthleteInvitation> {
  return apiFetch<AthleteInvitation>(
    token,
    `/api/invitations/${encodeURIComponent(invitationId)}/decline`,
    { method: "POST" },
  );
}

export async function fetchAthleteAccess(
  token: string,
  athleteId: string,
): Promise<AthleteAccessListResponse> {
  return apiFetch<AthleteAccessListResponse>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/access`,
  );
}

export async function createAthleteInvitation(
  token: string,
  athleteId: string,
  body: { email: string; role: AthleteAccessRole },
): Promise<AthleteInvitation> {
  return apiFetch<AthleteInvitation>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/invitations`,
    { method: "POST", body: JSON.stringify(body) },
  );
}

export async function revokeAthleteInvitation(
  token: string,
  athleteId: string,
  invitationId: string,
): Promise<void> {
  return apiFetch<void>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/invitations/${encodeURIComponent(invitationId)}`,
    { method: "DELETE" },
  );
}

export async function endAthleteAccessGrant(
  token: string,
  athleteId: string,
  accessId: string,
): Promise<void> {
  return apiFetch<void>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/access/${encodeURIComponent(accessId)}`,
    { method: "DELETE" },
  );
}

export async function createAthlete(
  token: string,
  body: {
    relationshipToAthlete: AthleteAccessRole;
    focusSportId: string;
    name: string;
    dateOfBirth: string;
  },
): Promise<Athlete> {
  return apiFetch<Athlete>(token, "/api/athletes", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function updateAthlete(
  token: string,
  athleteId: string,
  body: {
    name?: string;
    dateOfBirth?: string;
    focusSportId?: string;
  },
): Promise<Athlete> {
  return apiFetch<Athlete>(token, `/api/athletes/${encodeURIComponent(athleteId)}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function fetchAthleteGoals(token: string, athleteId: string): Promise<AthleteGoal[]> {
  const result = await apiFetch<{ goals: AthleteGoal[] }>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/goals`,
  );

  return result.goals;
}

export async function fetchAthleteOnboardingSummary(
  token: string,
  athleteId: string,
): Promise<AthleteOnboardingSummary | null> {
  const result = await apiFetch<{ summary: AthleteOnboardingSummary | null }>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/summaries?type=onboarding`,
  );

  return result.summary;
}

export async function fetchAthleteWeeklySummary(
  token: string,
  athleteId: string,
): Promise<AthleteWeeklySummary | null> {
  const result = await apiFetch<{ summary: AthleteWeeklySummary | null }>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/summaries?type=weekly`,
  );

  return result.summary;
}

export async function fetchWeeklyJobs(
  token: string,
  athleteId: string,
  from: string,
  to: string,
): Promise<WeeklyReportJob[]> {
  const params = new URLSearchParams({ from, to });
  const result = await apiFetch<{ jobs: WeeklyReportJob[] }>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/summaries/weekly?${params.toString()}`,
  );

  return result.jobs;
}

export async function fetchAthleteSummarySettings(
  token: string,
  athleteId: string,
): Promise<AthleteSummarySettings> {
  return apiFetch<AthleteSummarySettings>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/summary-settings`,
  );
}

export async function updateAthleteSummarySettings(
  token: string,
  athleteId: string,
  body: {
    summariesEnabled?: boolean;
    timeZone?: string | null;
    summaryLocale?: AppLocale | null;
    summaryTier?: AthleteSummaryTier;
  },
): Promise<AthleteSummarySettings> {
  return apiFetch<AthleteSummarySettings>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/summary-settings`,
    {
      method: "PATCH",
      body: JSON.stringify(body),
    },
  );
}

export async function fetchMonthlySummaryMonths(
  token: string,
  athleteId: string,
  from: string,
  to: string,
  timeZone: string,
): Promise<MonthlySummaryListItem[]> {
  const params = new URLSearchParams({ from, to, timeZone });
  const result = await apiFetch<{ months: MonthlySummaryListItem[] }>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/summaries/months?${params.toString()}`,
  );

  return result.months;
}

export async function fetchMonthlyJobAndSummary(
  token: string,
  athleteId: string,
  monthStart: string,
  timeZone?: string,
): Promise<MonthlyJobAndSummary> {
  const params = timeZone ? `?${new URLSearchParams({ timeZone }).toString()}` : "";
  return apiFetch<MonthlyJobAndSummary>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/summaries/monthly/${encodeURIComponent(monthStart)}${params}`,
  );
}

export async function fetchWeeklyJobAndSummary(
  token: string,
  athleteId: string,
  weekStart: string,
): Promise<WeeklyJobAndSummary> {
  return apiFetch<WeeklyJobAndSummary>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/summaries/weekly/${encodeURIComponent(weekStart)}`,
  );
}

export async function createWeeklySummary(
  token: string,
  athleteId: string,
  body: { weekStart: string; timeZone: string; locale: AppLocale },
): Promise<WeeklyJobAndSummary> {
  return apiFetch<WeeklyJobAndSummary>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/summaries/weekly`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

export async function createMonthlySummary(
  token: string,
  athleteId: string,
  body: { monthStart: string; timeZone: string; locale: AppLocale },
): Promise<void> {
  await apiFetch<unknown>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/summaries/monthly`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

export async function regenerateMonthlySummary(
  token: string,
  athleteId: string,
  body: { monthStart: string; timeZone: string; locale: AppLocale },
): Promise<void> {
  await apiFetch<unknown>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/summaries/monthly/regenerate`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

export async function regenerateWeeklySummary(
  token: string,
  athleteId: string,
  body: { weekStart: string; timeZone: string; locale: AppLocale },
): Promise<WeeklyJobAndSummary> {
  return apiFetch<WeeklyJobAndSummary>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/summaries/weekly/regenerate`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

export async function fetchAthleteProfileFields(
  token: string,
  athleteId: string,
  locale: AppLocale,
): Promise<AthleteProfileField[]> {
  const result = await apiFetch<{ items: AthleteProfileField[] }>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/profile-fields${catalogQuery(locale)}`,
  );

  return result.items;
}

export async function updateAthleteProfileFields(
  token: string,
  athleteId: string,
  locale: AppLocale,
  values: AthleteProfileFieldUpdate[],
): Promise<AthleteProfileField[]> {
  const result = await apiFetch<{ items: AthleteProfileField[] }>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/profile-fields${catalogQuery(locale)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ values }),
    },
  );

  return result.items;
}

export async function fetchSports(locale: AppLocale): Promise<Sport[] | null> {
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/sports${catalogQuery(locale)}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw await parseApiError(response);
    }

    const result = (await response.json()) as { items: Sport[] };
    return result.items;
  } catch {
    return null;
  }
}

export type EventMetricInput = {
  metricDefinitionId: string;
  numericValue?: number;
  textValue?: string;
  booleanValue?: boolean;
  unit?: string;
};

export type EventItemInput = {
  id?: string;
  eventItemTypeId: string;
  sortOrder?: number;
  label?: string;
  startedAt?: string;
  endedAt?: string;
  durationSeconds?: number;
  notes?: string;
  structuredData?: Record<string, unknown>;
  metrics?: EventMetricInput[];
  children?: EventItemInput[];
};

export type CreateEventBody = {
  eventTypeId: string;
  startedAt: string;
  source: "chat" | "form" | "voice" | "manual";
  title?: string;
  description?: string;
  endedAt?: string;
  durationSeconds?: number;
  intensity?: EventIntensity;
  originalInput?: string;
  structuredData?: Record<string, unknown>;
  metrics?: EventMetricInput[];
  items?: EventItemInput[];
};

export async function createEvent(
  token: string,
  athleteId: string,
  body: CreateEventBody,
): Promise<Event> {
  return apiFetch<Event>(token, `/api/athletes/${athleteId}/events`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function createEventsBatch(
  token: string,
  athleteId: string,
  body: { events: CreateEventBody[] },
): Promise<{ items: Event[] }> {
  return apiFetch<{ items: Event[] }>(token, `/api/athletes/${athleteId}/events/batch`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function fetchEvents(
  token: string,
  athleteId: string,
  query: {
    limit?: number;
    offset?: number;
    startedAtFrom?: string;
    startedAtTo?: string;
    sportId?: string;
    eventTypeId?: string;
    eventTypeIds?: string[];
    categories?: EventCategory[];
    include?: "metrics" | "items" | "metrics,items";
    locale: AppLocale;
  },
): Promise<EventListResponse> {
  const params = new URLSearchParams();
  params.set("locale", query.locale);

  if (query.limit !== undefined) {
    params.set("limit", String(query.limit));
  }

  if (query.offset !== undefined) {
    params.set("offset", String(query.offset));
  }

  if (query.startedAtFrom) {
    params.set("startedAtFrom", query.startedAtFrom);
  }

  if (query.startedAtTo) {
    params.set("startedAtTo", query.startedAtTo);
  }

  if (query.sportId) {
    params.set("sportId", query.sportId);
  }

  if (query.eventTypeId) {
    params.set("eventTypeId", query.eventTypeId);
  }

  for (const eventTypeId of query.eventTypeIds ?? []) {
    params.append("eventTypeIds", eventTypeId);
  }

  for (const category of query.categories ?? []) {
    params.append("categories", category);
  }

  if (query.include) {
    params.set("include", query.include);
  }

  const search = params.toString();

  const response = await fetch(
    `${getApiBaseUrl()}/api/athletes/${athleteId}/events${search ? `?${search}` : ""}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "force-cache",
      next: {
        tags: [athleteEventsCacheTag(athleteId)],
      },
    },
  );

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const result = (await response.json()) as EventListResponse;
  return result;
}

export async function fetchEventAggregate(
  token: string,
  athleteId: string,
  query: {
    startedAtFrom: string;
    startedAtTo: string;
    aggregation: EventAggregateKind;
    eventTypeIds?: string[];
    categories?: EventCategory[];
    metricDefinitionId?: string;
  },
): Promise<EventAggregate> {
  const params = new URLSearchParams({
    startedAtFrom: query.startedAtFrom,
    startedAtTo: query.startedAtTo,
    aggregation: query.aggregation,
  });

  for (const eventTypeId of query.eventTypeIds ?? []) {
    params.append("eventTypeIds", eventTypeId);
  }

  for (const category of query.categories ?? []) {
    params.append("categories", category);
  }

  if (query.metricDefinitionId) {
    params.set("metricDefinitionId", query.metricDefinitionId);
  }

  const response = await fetch(
    `${getApiBaseUrl()}/api/athletes/${athleteId}/events/aggregate?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "force-cache",
      next: {
        tags: [athleteEventsCacheTag(athleteId)],
      },
    },
  );

  if (!response.ok) {
    throw await parseApiError(response);
  }

  return (await response.json()) as EventAggregate;
}

export async function fetchEventItemTypes(
  locale: AppLocale,
  sportId?: string,
): Promise<EventItemType[]> {
  const query = catalogQuery(locale, sportId ? { sportId } : undefined);
  const response = await fetch(`${getApiBaseUrl()}/api/event-item-types${query}`, {
    next: {
      revalidate: EVENT_TYPES_REVALIDATE_SECONDS,
      tags: [EVENT_TYPES_CACHE_TAG],
    },
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const result = (await response.json()) as { items: EventItemType[] };
  return result.items;
}

export async function fetchEventItemTypesMetricDefinitions(
  locale: AppLocale,
  sportId?: string,
): Promise<EventItemTypeMetricDefinition[]> {
  const query = catalogQuery(locale, sportId ? { sportId } : undefined);
  const response = await fetch(
    `${getApiBaseUrl()}/api/event-item-types/metric-definitions${query}`,
    {
      next: {
        revalidate: EVENT_TYPES_REVALIDATE_SECONDS,
        tags: [EVENT_TYPES_CACHE_TAG],
      },
    },
  );

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const result = (await response.json()) as { items: EventItemTypeMetricDefinition[] };
  return result.items;
}

export async function fetchEventItemTypesChildTypes(
  locale: AppLocale,
  sportId?: string,
): Promise<EventItemTypeChildType[]> {
  const query = catalogQuery(locale, sportId ? { sportId } : undefined);
  const response = await fetch(`${getApiBaseUrl()}/api/event-item-types/child-types${query}`, {
    next: {
      revalidate: EVENT_TYPES_REVALIDATE_SECONDS,
      tags: [EVENT_TYPES_CACHE_TAG],
    },
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const result = (await response.json()) as { items: EventItemTypeChildType[] };
  return result.items;
}

export async function fetchEventItemAggregate(
  token: string,
  athleteId: string,
  query: {
    startedAtFrom: string;
    startedAtTo: string;
    eventItemTypeId: string;
    aggregation: EventItemAggregateKind;
    eventTypeIds?: string[];
    categories?: EventCategory[];
    label?: string;
    metricDefinitionId?: string;
  },
): Promise<EventItemAggregate> {
  const params = new URLSearchParams({
    startedAtFrom: query.startedAtFrom,
    startedAtTo: query.startedAtTo,
    eventItemTypeId: query.eventItemTypeId,
    aggregation: query.aggregation,
  });

  for (const eventTypeId of query.eventTypeIds ?? []) {
    params.append("eventTypeIds", eventTypeId);
  }

  for (const category of query.categories ?? []) {
    params.append("categories", category);
  }

  if (query.label) {
    params.set("label", query.label);
  }

  if (query.metricDefinitionId) {
    params.set("metricDefinitionId", query.metricDefinitionId);
  }

  const response = await fetch(
    `${getApiBaseUrl()}/api/athletes/${athleteId}/event-items/aggregate?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "force-cache",
      next: {
        tags: [athleteEventsCacheTag(athleteId)],
      },
    },
  );

  if (!response.ok) {
    throw await parseApiError(response);
  }

  return (await response.json()) as EventItemAggregate;
}

export async function fetchEventItems(
  token: string,
  athleteId: string,
  query: {
    startedAtFrom: string;
    startedAtTo: string;
    eventItemTypeId: string;
    limit?: number;
    offset?: number;
    eventTypeIds?: string[];
    categories?: EventCategory[];
    label?: string;
    locale: AppLocale;
  },
): Promise<EventItemListResponse> {
  const params = new URLSearchParams({
    startedAtFrom: query.startedAtFrom,
    startedAtTo: query.startedAtTo,
    eventItemTypeId: query.eventItemTypeId,
  });

  if (query.limit !== undefined) {
    params.set("limit", String(query.limit));
  }

  if (query.offset !== undefined) {
    params.set("offset", String(query.offset));
  }

  for (const eventTypeId of query.eventTypeIds ?? []) {
    params.append("eventTypeIds", eventTypeId);
  }

  for (const category of query.categories ?? []) {
    params.append("categories", category);
  }

  if (query.label) {
    params.set("label", query.label);
  }

  params.set("locale", query.locale);

  const response = await fetch(
    `${getApiBaseUrl()}/api/athletes/${athleteId}/event-items?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "force-cache",
      next: {
        tags: [athleteEventsCacheTag(athleteId)],
      },
    },
  );

  if (!response.ok) {
    throw await parseApiError(response);
  }

  return (await response.json()) as EventItemListResponse;
}

const EVENTS_PAGE_SIZE = 100;

type FetchEventsQuery = {
  startedAtFrom?: string;
  startedAtTo?: string;
  sportId?: string;
  eventTypeId?: string;
  include?: "metrics" | "items" | "metrics,items";
  locale: AppLocale;
};

export async function fetchAllEvents(
  token: string,
  athleteId: string,
  query: FetchEventsQuery,
): Promise<Event[]> {
  const events: Event[] = [];
  let offset = 0;
  let total = Number.POSITIVE_INFINITY;

  while (offset < total) {
    const page = await fetchEvents(token, athleteId, {
      ...query,
      limit: EVENTS_PAGE_SIZE,
      offset,
    });

    events.push(...page.items);
    total = page.pagination.total;
    offset += page.items.length;

    if (page.items.length === 0) {
      break;
    }
  }

  return events;
}

export async function fetchEvent(
  token: string,
  athleteId: string,
  eventId: string,
  query: {
    include?: "metrics" | "items" | "metrics,items";
    locale: AppLocale;
  },
): Promise<Event> {
  const params = new URLSearchParams();
  params.set("locale", query.locale);

  if (query.include) {
    params.set("include", query.include);
  }

  const search = params.toString();

  const response = await fetch(
    `${getApiBaseUrl()}/api/athletes/${athleteId}/events/${eventId}${search ? `?${search}` : ""}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "force-cache",
      next: {
        tags: [eventCacheTag(eventId)],
      },
    },
  );

  if (!response.ok) {
    throw await parseApiError(response);
  }

  return response.json() as Promise<Event>;
}

export async function updateEvent(
  token: string,
  athleteId: string,
  eventId: string,
  body: {
    eventTypeId?: string;
    startedAt?: string;
    title?: string | null;
    description?: string | null;
    endedAt?: string | null;
    durationSeconds?: number | null;
    intensity?: EventIntensity | null;
    structuredData?: Record<string, unknown>;
    metrics?: EventMetricInput[];
    items?: EventItemInput[];
  },
): Promise<Event> {
  return apiFetch<Event>(token, `/api/athletes/${athleteId}/events/${eventId}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function deleteEvent(
  token: string,
  athleteId: string,
  eventId: string,
): Promise<void> {
  return apiFetch<void>(token, `/api/athletes/${athleteId}/events/${eventId}`, {
    method: "DELETE",
  });
}

export async function fetchSportStats(
  token: string,
  athleteId: string,
  sportId: string,
  query: {
    startedAtFrom?: string;
    startedAtTo?: string;
    locale: AppLocale;
  },
): Promise<SportStats> {
  const params = new URLSearchParams();
  params.set("locale", query.locale);

  if (query.startedAtFrom) {
    params.set("startedAtFrom", query.startedAtFrom);
  }

  if (query.startedAtTo) {
    params.set("startedAtTo", query.startedAtTo);
  }

  const search = params.toString();

  const response = await fetch(
    `${getApiBaseUrl()}/api/athletes/${athleteId}/sports/${sportId}/stats${search ? `?${search}` : ""}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "force-cache",
      next: {
        tags: [athleteEventsCacheTag(athleteId)],
      },
    },
  );

  if (!response.ok) {
    throw await parseApiError(response);
  }

  return (await response.json()) as SportStats;
}

export async function fetchEventTypes(locale: AppLocale, sportId?: string): Promise<EventType[]> {
  const query = catalogQuery(locale, sportId ? { sportId } : undefined);
  const response = await fetch(`${getApiBaseUrl()}/api/event-types${query}`, {
    next: {
      revalidate: EVENT_TYPES_REVALIDATE_SECONDS,
      tags: [EVENT_TYPES_CACHE_TAG],
    },
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const result = (await response.json()) as { items: EventType[] };
  return result.items;
}

export async function fetchEventTypesMetricDefinitions(
  locale: AppLocale,
  sportId?: string,
): Promise<EventTypeMetricDefinition[]> {
  const query = catalogQuery(locale, sportId ? { sportId } : undefined);
  const response = await fetch(`${getApiBaseUrl()}/api/event-types/metric-definitions${query}`, {
    next: {
      revalidate: EVENT_TYPES_REVALIDATE_SECONDS,
      tags: [EVENT_TYPES_CACHE_TAG],
    },
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const result = (await response.json()) as { items: EventTypeMetricDefinition[] };
  return result.items;
}

export async function fetchEventTypeMetricDefinitions(
  eventTypeId: string,
  locale: AppLocale,
): Promise<EventTypeMetricDefinition[]> {
  const response = await fetch(
    `${getApiBaseUrl()}/api/event-types/${encodeURIComponent(eventTypeId)}/metric-definitions${catalogQuery(locale)}`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const result = (await response.json()) as { items: EventTypeMetricDefinition[] };
  return result.items;
}

export async function fetchEventTypeItemTypes(
  eventTypeId: string,
  locale: AppLocale,
): Promise<EventTypeItemType[]> {
  const response = await fetch(
    `${getApiBaseUrl()}/api/event-types/${encodeURIComponent(eventTypeId)}/item-types${catalogQuery(locale)}`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const result = (await response.json()) as { items: EventTypeItemType[] };
  return result.items;
}

export async function fetchEventItemTypeChildTypes(
  eventItemTypeId: string,
  locale: AppLocale,
): Promise<EventItemTypeChildType[]> {
  const response = await fetch(
    `${getApiBaseUrl()}/api/event-item-types/${encodeURIComponent(eventItemTypeId)}/child-types${catalogQuery(locale)}`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const result = (await response.json()) as { items: EventItemTypeChildType[] };
  return result.items;
}

export async function fetchEventItemTypeMetricDefinitions(
  eventItemTypeId: string,
  locale: AppLocale,
): Promise<EventItemTypeMetricDefinition[]> {
  const response = await fetch(
    `${getApiBaseUrl()}/api/event-item-types/${encodeURIComponent(eventItemTypeId)}/metric-definitions${catalogQuery(locale)}`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const result = (await response.json()) as { items: EventItemTypeMetricDefinition[] };
  return result.items;
}

export async function getEventMedia(
  token: string,
  athleteId: string,
  eventId: string,
  mediaId: string,
): Promise<EventMediaItem> {
  return apiFetch<EventMediaItem>(
    token,
    `/api/athletes/${athleteId}/events/${eventId}/media/${mediaId}`,
  );
}

export async function listEventMedia(
  token: string,
  athleteId: string,
  eventId: string,
): Promise<EventMediaListResponse> {
  return apiFetch<EventMediaListResponse>(
    token,
    `/api/athletes/${athleteId}/events/${eventId}/media`,
  );
}

export async function createMediaUploadIntent(
  token: string,
  athleteId: string,
  eventId: string,
  body: {
    kind: MediaKind;
    declaredMimeType: string;
    declaredByteSize: number;
    originalFilename?: string;
  },
): Promise<MediaUploadIntentResponse> {
  return apiFetch<MediaUploadIntentResponse>(
    token,
    `/api/athletes/${athleteId}/events/${eventId}/media/upload-intents`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

export async function completeMediaUpload(
  token: string,
  athleteId: string,
  eventId: string,
  mediaId: string,
): Promise<void> {
  await apiFetch<void>(
    token,
    `/api/athletes/${athleteId}/events/${eventId}/media/${mediaId}/complete-upload`,
    {
      method: "POST",
    },
  );
}

export async function getEventMediaReadUrl(
  token: string,
  athleteId: string,
  eventId: string,
  mediaId: string,
): Promise<MediaReadUrlResponse> {
  return apiFetch<MediaReadUrlResponse>(
    token,
    `/api/athletes/${athleteId}/events/${eventId}/media/${mediaId}/read-url`,
  );
}

export async function deleteEventMedia(
  token: string,
  athleteId: string,
  eventId: string,
  mediaId: string,
): Promise<void> {
  await apiFetch<void>(token, `/api/athletes/${athleteId}/events/${eventId}/media/${mediaId}`, {
    method: "DELETE",
  });
}

export async function getCurrentAthleteMedia(
  token: string,
  athleteId: string,
  slot: AthleteMediaSlot,
): Promise<AthleteMediaItem> {
  return apiFetch<AthleteMediaItem>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/media?slot=${encodeURIComponent(slot)}`,
  );
}

export async function getAthleteMedia(
  token: string,
  athleteId: string,
  mediaId: string,
): Promise<AthleteMediaItem> {
  return apiFetch<AthleteMediaItem>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/media/${encodeURIComponent(mediaId)}`,
  );
}

export async function createAthleteMediaUploadIntent(
  token: string,
  athleteId: string,
  body: {
    slot: AthleteMediaSlot;
    kind: "image";
    declaredMimeType: string;
    declaredByteSize: number;
    originalFilename?: string;
  },
): Promise<AthleteMediaUploadIntentResponse> {
  return apiFetch<AthleteMediaUploadIntentResponse>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/media/upload-intents`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

export async function completeAthleteMediaUpload(
  token: string,
  athleteId: string,
  mediaId: string,
): Promise<void> {
  await apiFetch<void>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/media/${encodeURIComponent(mediaId)}/complete-upload`,
    {
      method: "POST",
    },
  );
}

export async function deleteAthleteMedia(
  token: string,
  athleteId: string,
  mediaId: string,
): Promise<void> {
  await apiFetch<void>(
    token,
    `/api/athletes/${encodeURIComponent(athleteId)}/media/${encodeURIComponent(mediaId)}`,
    {
      method: "DELETE",
    },
  );
}

export async function createChatThread(token: string): Promise<ChatThread> {
  return apiFetch<ChatThread>(token, "/api/chat/threads", {
    method: "POST",
  });
}

async function fetchChatMessages(
  token: string,
  threadId: string,
  options: { limit: number; before?: string; cache: RequestCache },
): Promise<ChatMessageListResponse> {
  const params = new URLSearchParams({
    limit: String(options.limit),
  });
  params.append("excludeCapabilities", "event_update");
  params.append("excludeCapabilities", "onboarding");

  if (options.before) {
    params.set("before", options.before);
  }

  const response = await fetch(
    `${getApiBaseUrl()}/api/chat/threads/${encodeURIComponent(threadId)}/messages?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: options.cache,
      ...(options.cache === "force-cache"
        ? {
            next: {
              tags: [chatMessagesCacheTag(threadId)],
            },
          }
        : {}),
    },
  );

  if (!response.ok) {
    throw await parseApiError(response);
  }

  return response.json() as Promise<ChatMessageListResponse>;
}

export async function fetchLatestChatMessages(
  token: string,
  threadId: string,
  limit: number = CHAT_MESSAGES_PAGE_SIZE,
): Promise<ChatMessageListResponse> {
  return fetchChatMessages(token, threadId, { limit, cache: "force-cache" });
}

export async function fetchOlderChatMessages(
  token: string,
  threadId: string,
  before: string,
  limit: number = CHAT_MESSAGES_PAGE_SIZE,
): Promise<ChatMessageListResponse> {
  return fetchChatMessages(token, threadId, { limit, before, cache: "no-store" });
}

export async function fetchOnboardingChatMessages(
  token: string,
  threadId: string,
  athleteId: string,
  options: { limit?: number; before?: string } = {},
): Promise<ChatMessageListResponse> {
  const params = new URLSearchParams({
    limit: String(options.limit ?? CHAT_MESSAGES_PAGE_SIZE),
    capability: "onboarding",
    athleteId,
  });

  if (options.before) {
    params.set("before", options.before);
  }

  const response = await fetch(
    `${getApiBaseUrl()}/api/chat/threads/${encodeURIComponent(threadId)}/messages?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw await parseApiError(response);
  }

  return response.json() as Promise<ChatMessageListResponse>;
}

export async function fetchScopedChatMessages(
  token: string,
  threadId: string,
  scope: "event",
  scopeId: string,
  options: { limit?: number; before?: string } = {},
): Promise<ChatMessageListResponse> {
  const params = new URLSearchParams({
    limit: String(options.limit ?? CHAT_MESSAGES_PAGE_SIZE),
    capability: "event_update",
    scope,
    scopeId,
  });

  if (options.before) {
    params.set("before", options.before);
  }

  const response = await fetch(
    `${getApiBaseUrl()}/api/chat/threads/${encodeURIComponent(threadId)}/messages?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw await parseApiError(response);
  }

  return response.json() as Promise<ChatMessageListResponse>;
}

export async function submitChatMessage(
  token: string,
  threadId: string,
  body: {
    content: string;
    clientRequestId: string;
    timeZone: string;
    locale: AppLocale;
    eventId?: string;
    onboardingAthleteId?: string;
  },
): Promise<ChatRun> {
  return apiFetch<ChatRun>(token, `/api/chat/threads/${encodeURIComponent(threadId)}/messages`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

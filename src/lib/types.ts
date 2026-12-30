import type { AppLocale } from "@/lib/locale";

export type UserRole = "user" | "maintainer" | "admin";

export type MonthlyUsageMeter = {
  limitReached: boolean;
  /** 0–100 filled width of the usage bar. */
  percent: number;
};

export type MonthlyUsage = {
  periodStart: string;
  periodEnd: string;
  standard: MonthlyUsageMeter;
  assistant: MonthlyUsageMeter;
};

export type AthleteAccessRole = "parent" | "athlete";

export type AthleteSummaryTier = "standard" | "premium";

export type AthleteSummarySettings = {
  summariesEnabled: boolean;
  timeZone: string | null;
  summaryLocale: AppLocale | null;
  summaryTier: AthleteSummaryTier;
};

export type Athlete = {
  id: string;
  focusSportId: string;
  name: string;
  dateOfBirth: string | null;
  createdAt: string;
  deletedAt: string | null;
  relationshipToAthlete: AthleteAccessRole;
  focusSport: Sport;
};

export type AthleteListResponse = {
  items: Athlete[];
  pagination: {
    limit: number;
    offset: number;
    total: number;
  };
};

type AthleteProfileFieldValueType = "number" | "text" | "boolean";

type AthleteProfileFieldValue = {
  textValue: string | null;
  numericValue: string | null;
  booleanValue: boolean | null;
};

export type AthleteProfileField = {
  id: string;
  sportId: string | null;
  key: string;
  name: string;
  description: string | null;
  valueType: AthleteProfileFieldValueType;
  options: Array<{ value: string; name: string }> | null;
  sortOrder: number;
  value: AthleteProfileFieldValue | null;
};

export type AthleteOnboardingSummary = {
  id: string;
  sportId: string;
  type: "onboarding";
  text: string;
  updatedAt: string;
};

export type WeeklyReportGoalStatus = "forward" | "held_back" | "untouched";

export type WeeklyEffortLevel = "easy" | "moderate" | "hard";

type AthleteWeeklyReport = {
  whatHappened: string;
  effort: {
    level: WeeklyEffortLevel;
    reason: string;
  };
  goalProgress: Array<{
    goalId: string;
    status: WeeklyReportGoalStatus;
    evidence: string[];
  }>;
  highlights: string[];
  concerns: string[];
  nextFocus: Array<{ goalId: string; text: string }>;
  dataQuality: string;
};

export type WeeklySummaryGoal = {
  id: string;
  goalType: AthleteGoalType | null;
  title: string | null;
  description: string | null;
};

export type AthleteWeeklySummary = {
  id: string;
  sportId: string;
  type: "weekly";
  periodStart: string;
  periodEnd: string;
  report: AthleteWeeklyReport;
  goals: WeeklySummaryGoal[];
  updatedAt: string;
};

export type WeeklyReportJobStatus = "pending" | "running" | "done" | "skipped" | "failed";

export type WeeklyReportJob = {
  id: string;
  type: "weekly";
  periodStart: string;
  periodEnd: string;
  status: WeeklyReportJobStatus;
  reason: string | null;
  error: string | null;
  locale: "en" | "fi";
  model: string;
  attempts: number;
  regenerationCount: number;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
};

export type WeeklyJobAndSummary = {
  job: WeeklyReportJob | null;
  summary: AthleteWeeklySummary | null;
};

export type MonthlyWeekReadiness = "done" | "noEvents" | "missing" | "notEnded";

type MonthlySummaryReadinessReason = "missingWeeks" | "notEnded" | "notEnoughWeeks";

export type MonthlySummaryListWeek = {
  weekStart: string;
  weekEnd: string;
  jobStatus: WeeklyReportJobStatus | null;
  jobReason: string | null;
  readiness: MonthlyWeekReadiness;
};

type MonthlySummaryListJob = {
  id: string;
  type: "monthly";
  monthStart: string;
  periodStart: string;
  periodEnd: string;
  status: WeeklyReportJobStatus;
  reason: string | null;
  error: string | null;
  locale: "en" | "fi";
  model: string;
  attempts: number;
  regenerationCount: number;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
};

export type MonthlyReportPattern = {
  text: string;
  weekStarts: string[];
};

type AthleteMonthlySummary = {
  id: string;
  sportId: string;
  type: "monthly";
  monthStart: string;
  periodStart: string;
  periodEnd: string;
  report: AthleteWeeklyReport & { patterns: MonthlyReportPattern[] };
  goals: WeeklySummaryGoal[];
  updatedAt: string;
};

export type MonthlySummaryListItem = {
  monthStart: string;
  periodStart: string;
  periodEnd: string;
  canCreate: boolean;
  reason: MonthlySummaryReadinessReason | null;
  availableFrom: string;
  job: MonthlySummaryListJob | null;
  summary: { id: string; updatedAt: string } | null;
  weeks: MonthlySummaryListWeek[];
};

export type MonthlyJobAndSummary = Omit<MonthlySummaryListItem, "summary"> & {
  summary: AthleteMonthlySummary | null;
};

export type AthleteGoalType = "near" | "season" | "long_term";

export type AthleteGoal = {
  id: string;
  goalType: AthleteGoalType;
  title: string | null;
  description: string | null;
};

export type AthleteProfileFieldUpdate = {
  profileFieldId: string;
  textValue?: string | null;
  numericValue?: number | null;
  booleanValue?: boolean | null;
};

type AthleteInvitationStatus = "pending" | "accepted" | "declined" | "revoked" | "expired";

type AthleteInvitationUser = {
  id: string;
  email: string;
  name: string | null;
};

export type AthleteInvitation = {
  id: string;
  athleteId: string;
  invitedEmail: string;
  role: AthleteAccessRole;
  status: AthleteInvitationStatus;
  expiresAt: string;
  createdAt: string;
  invitedBy: AthleteInvitationUser;
  athlete: {
    id: string;
    name: string;
  };
};

export type AthleteInvitationInboxResponse = {
  items: AthleteInvitation[];
};

export type AcceptAthleteInvitationResponse = {
  invitation: AthleteInvitation;
  access: {
    id: string;
    athleteId: string;
    role: AthleteAccessRole;
    createdAt: string;
  };
};

export type AthleteAccessMember = {
  id: string;
  role: AthleteAccessRole;
  invitationId: string | null;
  createdAt: string;
  user: AthleteInvitationUser;
};

export type AthleteAccessListResponse = {
  members: AthleteAccessMember[];
  invitations: AthleteInvitation[];
};

export type EventCategory =
  | "training"
  | "competition"
  | "recovery"
  | "health"
  | "nutrition"
  | "mood"
  | "measurement"
  | "note"
  | "travel"
  | "equipment"
  | "other";

export type MetricValueType = "number" | "text" | "boolean";

export type CatalogTranslations = {
  fi?: {
    name: string;
    description?: string;
  };
};

export type CatalogTranslationsPatch = {
  fi?: CatalogTranslations["fi"] | null;
};

export type Sport = {
  id: string;
  slug: string;
  name: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  translations?: CatalogTranslations;
};

export type DemoAllowedEmail = {
  id: string;
  email: string;
  createdAt: string;
};

export type DemoAllowedEmailList = {
  enabled: boolean;
  items: DemoAllowedEmail[];
};

export type EventType = {
  id: string;
  sportId: string | null;
  category: EventCategory;
  slug: string;
  name: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  sport: Sport | null;
  translations?: CatalogTranslations;
};

export type EventIntensity = "light" | "moderate" | "hard";

export type EventMetric = {
  id: string;
  eventId: string;
  metricDefinitionId: string;
  numericValue: string | null;
  textValue: string | null;
  booleanValue: boolean | null;
  unit: string | null;
  createdAt: string;
  updatedAt: string;
  metricDefinition: MetricDefinition;
};

export type EventItemMetric = {
  id: string;
  eventItemId: string;
  metricDefinitionId: string;
  numericValue: string | null;
  textValue: string | null;
  booleanValue: boolean | null;
  unit: string | null;
  createdAt: string;
  updatedAt: string;
  metricDefinition: MetricDefinition;
};

export type EventItem = {
  id: string;
  eventId: string;
  eventItemTypeId: string;
  parentEventItemId: string | null;
  sortOrder: number;
  label: string | null;
  startedAt: string | null;
  endedAt: string | null;
  durationSeconds: number | null;
  notes: string | null;
  structuredData: unknown | null;
  createdAt: string;
  updatedAt: string;
  eventItemType: EventItemType;
  metrics: EventItemMetric[];
  children: EventItem[];
};

export type Event = {
  id: string;
  athleteId: string;
  eventTypeId: string;
  createdByUserId: string;
  sportId: string | null;
  category: EventCategory;
  title: string | null;
  description: string | null;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number | null;
  intensity: EventIntensity | null;
  source: "chat" | "form" | "voice" | "manual";
  originalInput: string | null;
  structuredData: unknown | null;
  createdAt: string;
  updatedAt: string;
  eventType: EventType;
  metrics?: EventMetric[];
  items?: EventItem[];
};

export type EventListResponse = {
  items: Event[];
  pagination: {
    limit: number;
    offset: number;
    total: number;
  };
};

export type EventAggregateKind = "count" | "durationSeconds" | "metric" | "metricAverage";

type AthleteStreakDay = {
  date: string;
  logged: boolean;
};

export type AthleteStreak = {
  timeZone: string;
  currentStreakDays: number;
  bestStreakDays: number;
  days: AthleteStreakDay[];
};

export type EventAggregate = {
  athleteId: string;
  aggregation: EventAggregateKind;
  metricDefinitionId: string | null;
  canonicalUnit: string | null;
  total: number;
  matchingEventCount: number;
  eventsWithValue: number;
};

export type EventItemAggregateKind = "count" | "durationSeconds" | "metric" | "metricAverage";

export type EventItemAggregate = {
  athleteId: string;
  aggregation: EventItemAggregateKind;
  eventItemTypeId: string;
  metricDefinitionId: string | null;
  canonicalUnit: string | null;
  total: number;
  matchingItemCount: number;
  itemsWithValue: number;
  descendantItemsWithValue: number;
};

type EventItemListEvent = {
  id: string;
  startedAt: string;
  title: string | null;
  eventType: EventType;
};

export type EventItemListItem = {
  id: string;
  eventId: string;
  eventItemTypeId: string;
  parentEventItemId: string | null;
  sortOrder: number;
  label: string | null;
  startedAt: string | null;
  endedAt: string | null;
  durationSeconds: number | null;
  notes: string | null;
  structuredData: unknown | null;
  createdAt: string;
  updatedAt: string;
  eventItemType: EventItemType;
  event: EventItemListEvent;
};

export type EventItemListResponse = {
  items: EventItemListItem[];
  pagination: {
    limit: number;
    offset: number;
    total: number;
  };
};

type SportStatsEventTypeStats = {
  name: string;
  durationSeconds: number;
  metrics?: Record<string, SportStatsMetricStats>;
};

type SportStatsMetricStats = {
  name: string;
  canonicalUnit: string | null;
  total: number;
  eventCount?: number;
};

export type SportStats = {
  athleteId: string;
  sportId: string;
  eventTypes: Record<string, SportStatsEventTypeStats>;
};

export type MetricDefinition = {
  id: string;
  sportId: string | null;
  key: string;
  name: string;
  description: string | null;
  valueType: MetricValueType;
  canonicalUnit: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  sport: Sport | null;
  translations?: CatalogTranslations;
};

export type EventTypeMetricDefinition = {
  id: string;
  eventTypeId: string;
  metricDefinitionId: string;
  required: boolean;
  sortOrder: number;
  metricDefinition: MetricDefinition;
};

export type EventItemType = {
  id: string;
  sportId: string | null;
  slug: string;
  name: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  sport: Sport | null;
  translations?: CatalogTranslations;
};

export type EventTypeItemType = {
  id: string;
  eventTypeId: string;
  eventItemTypeId: string;
  required: boolean;
  sortOrder: number;
  eventItemType: EventItemType;
};

export type EventItemTypeChildType = {
  id: string;
  parentEventItemTypeId: string;
  childEventItemTypeId: string;
  sortOrder: number;
  childEventItemType: EventItemType;
};

export type EventItemTypeMetricDefinition = {
  id: string;
  eventItemTypeId: string;
  metricDefinitionId: string;
  required: boolean;
  sortOrder: number;
  metricDefinition: MetricDefinition;
};

export const EVENT_CATEGORIES: EventCategory[] = [
  "training",
  "competition",
  "recovery",
  "health",
  "nutrition",
  "mood",
  "measurement",
  "note",
  "travel",
  "equipment",
  "other",
];

export const METRIC_VALUE_TYPES: MetricValueType[] = ["number", "text", "boolean"];

export type MediaKind = "image" | "video";

export type MediaStatus = "uploading" | "queued" | "processing" | "ready" | "failed";

export type AthleteMediaSlot = "profile";

export type AthleteMediaItem = {
  id: string;
  slot: AthleteMediaSlot;
  kind: MediaKind;
  status: MediaStatus;
  originalFilename: string | null;
  width: number | null;
  height: number | null;
  originalWidth: number | null;
  originalHeight: number | null;
  durationSeconds: number | null;
  failureCode: string | null;
  contentUrl: string | null;
  updatedAt: string;
};

export type AthleteMediaUploadIntentResponse = {
  id: string;
  athleteId: string;
  slot: AthleteMediaSlot;
  kind: MediaKind;
  status: MediaStatus;
  declaredMimeType: string;
  declaredByteSize: number;
  originalFilename: string | null;
  uploadUrl: string;
  uploadExpiresAt: string;
  createdAt: string;
};

export type EventMediaItem = {
  id: string;
  kind: MediaKind;
  status: MediaStatus;
  originalFilename: string | null;
  width: number | null;
  height: number | null;
  originalWidth: number | null;
  originalHeight: number | null;
  durationSeconds: number | null;
  failureCode: string | null;
  updatedAt: string;
};

export type EventMediaReadAssets = {
  readUrl: string;
  readExpiresAt: string;
  posterUrl: string | null;
  posterExpiresAt: string | null;
};

export type EventMediaListResponse = {
  items: EventMediaItem[];
};

export type MediaUploadIntentResponse = {
  id: string;
  eventId: string;
  kind: MediaKind;
  status: MediaStatus;
  declaredMimeType: string;
  declaredByteSize: number;
  originalFilename: string | null;
  uploadUrl: string;
  uploadExpiresAt: string;
  createdAt: string;
};

export type MediaReadUrlResponse = {
  id: string;
  readUrl: string;
  readExpiresAt: string;
  posterUrl: string | null;
  posterExpiresAt: string | null;
};

type ChatMessageRole = "user" | "assistant";

type ChatRunStatus = "received" | "processing" | "completed" | "failed";

type ChatToolCallStatus = "requested" | "succeeded" | "failed";

export type ChatThreadKind = "general" | "event" | "onboarding";

export type ChatThread = {
  id: string;
  kind: ChatThreadKind;
  scopeId: string | null;
  title: string | null;
  lastMessageAt: string;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ChatMessage = {
  id: string;
  chatThreadId: string;
  role: ChatMessageRole;
  content: string;
  clientRequestId: string | null;
  createdAt: string;
};

type ChatToolCall = {
  id: string;
  chatRunId: string;
  toolName: string;
  arguments: unknown;
  result: unknown | null;
  status: ChatToolCallStatus;
  createdAt: string;
  completedAt: string | null;
};

export type ChatRun = {
  id: string;
  chatThreadId: string;
  status: ChatRunStatus;
  failureCode: string | null;
  failureMessage: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  userMessage: ChatMessage;
  assistantMessage: ChatMessage | null;
  toolCalls: ChatToolCall[];
};

export type ChatMessageListResponse = {
  items: ChatMessage[];
  pagination: {
    limit: number;
    total: number;
    hasMore: boolean;
  };
};

export type ChatThreadListResponse = {
  items: ChatThread[];
  pagination: {
    limit: number;
    total: number;
    hasMore: boolean;
  };
};

export function formatCategoryLabel(category: EventCategory): string {
  return category.replace(/_/g, " ");
}

"use client";

import { useState, type ReactNode } from "react";

import type { AppLocale } from "@/lib/locale";
import { getMessages } from "@/lib/messages";
import type {
  AthleteGoalType,
  AthleteWeeklySummary,
  MonthlyReportPattern,
  WeeklyEffortLevel,
  WeeklyReportGoalStatus,
  WeeklySummaryGoal,
} from "@/lib/types";
import { addMondayWeeks, formatWeeklyPeriodRange } from "@/lib/weekly-report";

const GOAL_ACCENT: Record<AthleteGoalType, string> = {
  near: "bg-[#b7d7ec]",
  season: "bg-[#7eafd4]",
  long_term: "bg-[#4d7394]",
};

const STATUS_CHIP: Record<WeeklyReportGoalStatus, string> = {
  forward: "bg-[#163028] text-[#8ee0b8]",
  held_back: "bg-[#2c2114] text-[#ffb35a]",
  untouched: "bg-white/5 text-zinc-400",
};

const EFFORT_CHIP: Record<WeeklyEffortLevel, string> = {
  easy: "bg-[#163028] text-[#8ee0b8]",
  moderate: "bg-[#2c2114] text-[#ffb35a]",
  hard: "bg-[#2c1618] text-[#ff8d7a]",
};

const SECTION_TONE = {
  whatHappened: "text-[#b7d7ec]",
  highlights: "text-[#b7d7ec]",
  concerns: "text-[#ffc56e]",
  nextFocus: "text-[#b7d7ec]",
  goals: "text-zinc-300",
  data: "text-zinc-500",
} as const;

const SECTION_DOT = {
  highlights: "bg-[#b7d7ec]",
  concerns: "bg-[#ffc56e]",
  nextFocus: "bg-[#b7d7ec]",
} as const;

function goalDetails(goals: WeeklySummaryGoal[], goalId: string) {
  const goal = goals.find((item) => item.id === goalId);
  if (!goal) {
    return { name: null, goalType: null };
  }

  return {
    name: goal.title ?? goal.description,
    goalType: goal.goalType,
  };
}

function ReportSection({
  title,
  tone,
  children,
}: {
  title: string;
  tone: keyof typeof SECTION_TONE;
  children: ReactNode;
}) {
  return (
    <section className="mt-5 border-t border-white/10 pt-4">
      <h3 className={`text-xs font-semibold tracking-wide uppercase ${SECTION_TONE[tone]}`}>
        {title}
      </h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function ReportLines({
  title,
  lines,
  tone,
  bullets = false,
}: {
  title: string;
  lines: string[];
  tone: keyof typeof SECTION_TONE;
  bullets?: boolean;
}) {
  if (lines.length === 0) {
    return null;
  }

  return (
    <ReportSection title={title} tone={tone}>
      <ul className="list-none space-y-1.5">
        {lines.map((line, index) => (
          <li
            key={`${index}-${line}`}
            className={`text-sm leading-6 text-zinc-200 ${bullets ? "flex gap-2" : ""}`}
          >
            {bullets && (tone === "highlights" || tone === "concerns" || tone === "nextFocus") ? (
              <SectionDot tone={tone} />
            ) : null}
            <span>{line}</span>
          </li>
        ))}
      </ul>
    </ReportSection>
  );
}

function SectionDot({ tone }: { tone: keyof typeof SECTION_DOT }) {
  return (
    <span className="flex h-6 shrink-0 items-center" aria-hidden="true">
      <span className={`size-1.5 rounded-full ${SECTION_DOT[tone]}`} />
    </span>
  );
}

type ReportCardSummary = {
  periodStart: string;
  periodEnd: string;
  goals: WeeklySummaryGoal[];
  report: AthleteWeeklySummary["report"] & {
    patterns?: MonthlyReportPattern[];
  };
};

type WeeklyReportCardProps = {
  summary: ReportCardSummary;
  locale: AppLocale;
  headerAction?: ReactNode;
  defaultOpen?: boolean;
  collapsible?: boolean;
  title?: string;
};

export function WeeklyReportCard({
  summary,
  locale,
  headerAction,
  defaultOpen = false,
  collapsible = true,
  title,
}: WeeklyReportCardProps) {
  const messages = getMessages(locale);
  const report = summary.report;
  const reportTitle = title ?? messages.profile.weeklyReport;
  const range = formatWeeklyPeriodRange(summary.periodStart, summary.periodEnd, locale);
  const [open, setOpen] = useState(defaultOpen);
  const expanded = collapsible ? open : true;
  const headerClassName = "px-4 py-5 sm:px-5";
  const patterns = report.patterns ?? [];
  const hasMore =
    report.highlights.length > 0 ||
    report.concerns.length > 0 ||
    report.goalProgress.length > 0 ||
    report.nextFocus.length > 0 ||
    report.dataQuality.length > 0 ||
    patterns.length > 0;
  const canToggle = collapsible && hasMore;

  function toggle() {
    setOpen((value) => !value);
  }

  return (
    <section className="overflow-hidden rounded-2xl bg-[#171b22]">
      <div className={headerClassName}>
        <div className="flex items-start justify-between gap-3">
          {canToggle ? (
            <button
              type="button"
              aria-expanded={expanded}
              onClick={toggle}
              className="min-w-0 flex-1 cursor-pointer text-left"
            >
              <span className="block text-base font-semibold text-white">{reportTitle}</span>
              <span className="mt-0.5 block text-xs tracking-wide text-zinc-500">{range}</span>
            </button>
          ) : (
            <div className="min-w-0">
              <p className="text-base font-semibold text-white">{reportTitle}</p>
              <p className="mt-0.5 text-xs tracking-wide text-zinc-500">{range}</p>
            </div>
          )}
          <div className="flex shrink-0 items-center gap-3">
            {headerAction}
            {canToggle ? (
              <button
                type="button"
                aria-expanded={expanded}
                aria-label={reportTitle}
                onClick={toggle}
                className="cursor-pointer text-[#9ec9e8]"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className={`size-4 transition ${expanded ? "rotate-180" : ""}`}
                >
                  <path d="M5 7.5 10 12.5 15 7.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="px-4 pb-5 sm:px-5">
        <div className="pt-1">
          <span
            className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${EFFORT_CHIP[report.effort.level]}`}
          >
            {messages.profile.effortLevel[report.effort.level]}
          </span>
          <p className="mt-2 text-sm leading-6 text-zinc-200">{report.effort.reason}</p>
        </div>
        {report.whatHappened ? (
          <ReportSection title={messages.profile.reportSections.whatHappened} tone="whatHappened">
            <p className="whitespace-pre-wrap text-sm leading-6 text-zinc-100">
              {report.whatHappened}
            </p>
          </ReportSection>
        ) : null}

        {expanded ? (
          <>
            <ReportLines
              title={messages.profile.reportSections.highlights}
              lines={report.highlights}
              tone="highlights"
              bullets
            />
            <ReportLines
              title={messages.profile.reportSections.concerns}
              lines={report.concerns}
              tone="concerns"
              bullets
            />

            {report.goalProgress.length > 0 ? (
              <ReportSection title={messages.profile.reportSections.goalProgress} tone="goals">
                <ul className="list-none">
                  {report.goalProgress.map((item) => {
                    const goal = goalDetails(summary.goals, item.goalId);
                    return (
                      <GoalProgress
                        key={item.goalId}
                        name={goal.name}
                        goalType={goal.goalType}
                        status={item.status}
                        statusLabel={messages.profile.goalStatus[item.status]}
                        evidence={item.evidence}
                      />
                    );
                  })}
                </ul>
              </ReportSection>
            ) : null}

            {report.nextFocus.length > 0 ? (
              <ReportSection title={messages.profile.reportSections.nextFocus} tone="nextFocus">
                <ul className="list-none space-y-1.5">
                  {report.nextFocus.map((item, index) => (
                    <li
                      key={`${item.goalId}-${index}`}
                      className="flex gap-2 text-sm leading-6 text-zinc-200"
                    >
                      <SectionDot tone="nextFocus" />
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </ReportSection>
            ) : null}

            {patterns.length > 0 ? (
              <ReportSection title={messages.profile.reportSections.patterns} tone="highlights">
                <ul className="list-none space-y-3">
                  {patterns.map((pattern) => (
                    <li key={`${pattern.text}-${pattern.weekStarts.join("-")}`}>
                      <p className="text-sm leading-6 text-zinc-200">{pattern.text}</p>
                      <p className="mt-0.5 text-xs tracking-wide text-zinc-500">
                        {pattern.weekStarts
                          .map((weekStart) =>
                            formatWeeklyPeriodRange(
                              weekStart,
                              addMondayWeeks(weekStart, 1),
                              locale,
                            ),
                          )
                          .join(", ")}
                      </p>
                    </li>
                  ))}
                </ul>
              </ReportSection>
            ) : null}

            {report.dataQuality ? (
              <ReportSection title={messages.profile.reportSections.dataQuality} tone="data">
                <p className="text-sm leading-6 text-zinc-400">{report.dataQuality}</p>
              </ReportSection>
            ) : null}
          </>
        ) : null}
      </div>
    </section>
  );
}

function GoalProgress({
  name,
  goalType,
  status,
  statusLabel,
  evidence,
}: {
  name: string | null;
  goalType: AthleteGoalType | null;
  status: WeeklyReportGoalStatus;
  statusLabel: string;
  evidence: string[];
}) {
  return (
    <li className="flex gap-3 py-3 first:pt-0 last:pb-0">
      <span
        aria-hidden="true"
        className={`my-1 w-1 shrink-0 rounded-full ${goalType ? GOAL_ACCENT[goalType] : "bg-zinc-600"}`}
      />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          {name ? <span className="text-sm font-medium text-white">{name}</span> : null}
          <span
            className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${STATUS_CHIP[status]}`}
          >
            {statusLabel}
          </span>
        </span>
        {evidence.length > 0 ? (
          <ul className="mt-2 list-none space-y-1">
            {evidence.map((line, index) => (
              <li key={`${index}-${line}`} className="text-sm leading-6 text-zinc-300">
                {line}
              </li>
            ))}
          </ul>
        ) : null}
      </span>
    </li>
  );
}

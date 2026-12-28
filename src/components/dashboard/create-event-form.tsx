"use client";

import {
  startTransition,
  useActionState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type SubmitEvent,
} from "react";

import {
  createEventAction,
  updateEventAction,
  type DashboardActionState,
} from "@/app/(authenticated)/dashboard/actions";
import { FormMessage } from "@/components/admin/form-message";
import { SubmitButton } from "@/components/admin/submit-button";
import { EventTypeMetricsSection } from "@/components/dashboard/event-metric-fields";
import { EventItemsSection } from "@/components/dashboard/event-items/event-items-section";
import { DatePickerInput } from "@/components/date-picker-input";
import { DurationPartsFields } from "@/components/form/duration-parts-fields";
import { FormSelect } from "@/components/form/form-select";
import { OptionPills } from "@/components/form/option-pills";
import { TimePickerInput } from "@/components/time-picker-input";
import { formatEventIntensityLabel } from "@/lib/enum-labels";
import { groupEventTypes } from "@/lib/event-type-groups";
import { useAppLocale } from "@/lib/locale-context";
import { getMessages } from "@/lib/messages";
import { type EventItemFormCatalog } from "@/lib/event-item-form";
import { eventDatePickerToYear } from "@/lib/date-range";
import { defaultCreateFormValues, eventToFormValues } from "@/lib/event-form-values";
import { EVENT_DURATION_FIELDS } from "@/lib/event-metric-form";
import { getZonedDateString, getZonedTimeString } from "@/lib/time-zone";
import {
  EVENT_DESCRIPTION_MAX_LENGTH,
  EVENT_TIMING_MODE_FIELD,
  EVENT_TITLE_MAX_LENGTH,
  getEventFormValidationError,
  type EventTimingMode,
} from "@/lib/event-form-schema";
import type { Event, EventIntensity, EventType, EventTypeMetricDefinition } from "@/lib/types";

const initialState: DashboardActionState = {};

const inputClassName =
  "w-full rounded-xl border border-white/10 bg-[#1c222c] px-3 py-2.5 text-sm text-white focus:border-[#9ec9e8] focus:outline-none focus:ring-2 focus:ring-[#9ec9e8]/20";

const INTENSITY_VALUES = ["light", "moderate", "hard"] as const satisfies EventIntensity[];

export type EventFormApplyHandlers = {
  applyEventType: (eventTypeId: string) => void;
  applyDate: (eventDate: string) => void;
};

type EventFormProps = {
  athleteId: string;
  timeZone: string;
  eventTypes: EventType[];
  focusSportName: string;
  event?: Event;
  defaultEventTypeId?: string;
  defaultEventDate?: string;
  onApplyHandlersReady?: (handlers: EventFormApplyHandlers) => void;
  onSuccess?: () => void;
};

export function EventForm({
  athleteId,
  timeZone,
  eventTypes,
  focusSportName,
  event,
  defaultEventTypeId,
  defaultEventDate,
  onApplyHandlersReady,
  onSuccess,
}: EventFormProps) {
  const isEdit = event !== undefined;
  const isCreate = !isEdit;
  const [clientError, setClientError] = useState<string | null>(null);
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    isEdit ? updateEventAction : createEventAction,
    initialState,
  );

  const locale = useAppLocale();
  const messages = getMessages(locale);
  const groups = useMemo(
    () => groupEventTypes(eventTypes, focusSportName, locale),
    [eventTypes, focusSportName, locale],
  );
  const intensityOptions = useMemo(
    () => [
      { value: "", label: messages.common.notSet },
      ...INTENSITY_VALUES.map((value) => ({
        value,
        label: formatEventIntensityLabel(value, locale),
      })),
    ],
    [locale, messages.common.notSet],
  );
  const eventDateToYear = eventDatePickerToYear();
  const values = useMemo(
    () =>
      event
        ? eventToFormValues(event, timeZone)
        : defaultCreateFormValues(
            defaultEventTypeId,
            defaultEventDate ?? getZonedDateString(timeZone),
            getZonedTimeString(timeZone),
          ),
    [event, timeZone, defaultEventTypeId, defaultEventDate],
  );
  const [eventTypeId, setEventTypeId] = useState(values.eventTypeId);
  const [eventDate, setEventDate] = useState(values.eventDate);
  const [timingMode, setTimingMode] = useState<EventTimingMode>(
    event?.endedAt && !event.durationSeconds ? "endTime" : "duration",
  );
  const [endFieldsResetKey, setEndFieldsResetKey] = useState(0);
  const [endFieldsCleared, setEndFieldsCleared] = useState(false);
  const [selectedEventTypeId, setSelectedEventTypeId] = useState(values.eventTypeId);
  const [metricMappings, setMetricMappings] = useState<EventTypeMetricDefinition[]>([]);
  const [metricFieldsLoading, setMetricFieldsLoading] = useState(Boolean(values.eventTypeId));
  const [metricFieldsLoadError, setMetricFieldsLoadError] = useState<string | null>(null);
  const [itemCatalog, setItemCatalog] = useState<EventItemFormCatalog | null>(null);
  const [itemFieldsLoading, setItemFieldsLoading] = useState(Boolean(values.eventTypeId));
  const [itemFieldsLoadError, setItemFieldsLoadError] = useState<string | null>(null);
  const [metricFieldsResetKey, setMetricFieldsResetKey] = useState(values.eventTypeId || "initial");

  const handleEventTypeChange = useCallback((nextEventTypeId: string) => {
    setEventTypeId(nextEventTypeId);
    setSelectedEventTypeId((currentEventTypeId) => {
      if (currentEventTypeId === nextEventTypeId) {
        return currentEventTypeId;
      }

      setMetricFieldsResetKey(nextEventTypeId || "initial");
      setMetricMappings([]);
      setMetricFieldsLoading(Boolean(nextEventTypeId));
      setMetricFieldsLoadError(null);
      setItemCatalog(null);
      setItemFieldsLoading(Boolean(nextEventTypeId));
      setItemFieldsLoadError(null);

      return nextEventTypeId;
    });
  }, []);

  const applyDate = useCallback((nextEventDate: string) => {
    setEventDate(nextEventDate);
  }, []);

  useEffect(() => {
    if (!isCreate || !onApplyHandlersReady) {
      return;
    }

    onApplyHandlersReady({
      applyEventType: handleEventTypeChange,
      applyDate,
    });
  }, [applyDate, handleEventTypeChange, isCreate, onApplyHandlersReady]);

  useEffect(() => {
    if (state.success) {
      onSuccess?.();
    }
  }, [state.success, onSuccess]);

  const selectedEventType = useMemo(
    () => eventTypes.find((eventType) => eventType.id === selectedEventTypeId),
    [eventTypes, selectedEventTypeId],
  );
  const metricFieldsLoaded =
    selectedEventTypeId !== "" && !metricFieldsLoading && metricFieldsLoadError === null;
  const itemsEnabled = Boolean(itemCatalog && itemCatalog.roots.length > 0);
  const itemsLoaded = itemsEnabled && !itemFieldsLoading && itemFieldsLoadError === null;

  const validateFormData = useCallback(
    (formData: FormData) => {
      if (selectedEventTypeId && metricFieldsLoading) {
        return "Metric fields are still loading. Try again in a moment.";
      }

      if (selectedEventTypeId && metricFieldsLoadError) {
        return "Metric fields could not be loaded for this event type.";
      }

      if (selectedEventTypeId && itemFieldsLoading) {
        return "Item fields are still loading. Try again in a moment.";
      }

      if (selectedEventTypeId && itemFieldsLoadError) {
        return "Item fields could not be loaded for this event type.";
      }

      return getEventFormValidationError(formData, metricMappings, itemCatalog, {
        timeZone,
        requireEventId: isEdit,
      });
    },
    [
      isEdit,
      itemCatalog,
      itemFieldsLoadError,
      itemFieldsLoading,
      metricFieldsLoadError,
      metricFieldsLoading,
      metricMappings,
      selectedEventTypeId,
      timeZone,
    ],
  );

  const syncValidationFromForm = useCallback(() => {
    if (!showValidationErrors || !formRef.current) {
      return;
    }

    setClientError(validateFormData(new FormData(formRef.current)));
  }, [showValidationErrors, validateFormData]);

  useEffect(() => {
    syncValidationFromForm();
  }, [
    eventTypeId,
    eventDate,
    endFieldsResetKey,
    metricFieldsLoadError,
    metricFieldsLoading,
    metricMappings,
    itemCatalog,
    itemFieldsLoadError,
    itemFieldsLoading,
    timingMode,
    syncValidationFromForm,
  ]);

  const handleSubmit = useCallback(
    (submitEvent: SubmitEvent<HTMLFormElement>) => {
      submitEvent.preventDefault();
      setShowValidationErrors(true);

      const formData = new FormData(submitEvent.currentTarget);
      const error = validateFormData(formData);

      if (error) {
        setClientError(error);
        return;
      }

      setClientError(null);

      startTransition(() => {
        formAction(formData);
      });
    },
    [formAction, validateFormData],
  );

  if (eventTypes.length === 0) {
    return <p className="text-sm text-zinc-400">{messages.events.noEventTypes}</p>;
  }

  return (
    <>
      <form
        ref={formRef}
        className="space-y-4"
        onInput={syncValidationFromForm}
        onChange={syncValidationFromForm}
        onSubmit={handleSubmit}
      >
        <input type="hidden" name="athleteId" value={athleteId} />
        <input type="hidden" name="eventTypeSlug" value={selectedEventType?.slug ?? ""} />
        {metricFieldsLoaded ? <input type="hidden" name="metricsLoaded" value="1" /> : null}
        {itemsLoaded ? <input type="hidden" name="itemsLoaded" value="1" /> : null}
        {isEdit ? <input type="hidden" name="eventId" value={event.id} /> : null}

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-zinc-300">{messages.events.eventType}</span>
          <FormSelect
            name="eventTypeId"
            placeholder={messages.events.selectEventType}
            className={inputClassName}
            {...(isCreate
              ? { value: eventTypeId, onValueChange: handleEventTypeChange }
              : { defaultValue: values.eventTypeId, onValueChange: handleEventTypeChange })}
            groups={groups.map((group) => ({
              label: group.label,
              options: group.items.map((eventType) => ({
                value: eventType.id,
                label: eventType.name,
              })),
            }))}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-zinc-300">{messages.events.date}</span>
            <DatePickerInput
              name="eventDate"
              {...(isCreate
                ? { value: eventDate, onChange: applyDate }
                : { defaultValue: values.eventDate, onChange: applyDate })}
              placeholder={messages.events.selectDate}
              className={inputClassName}
              toYear={eventDateToYear}
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-zinc-300">{messages.events.startTime}</span>
            <TimePickerInput
              name="eventTime"
              defaultValue={values.eventTime}
              placeholder={messages.events.selectTime}
              className={inputClassName}
              clearable
            />
            <span className="text-xs text-zinc-500">{messages.events.midnightHint}</span>
          </label>
        </div>

        <div className="space-y-4">
          <div className="space-y-3">
            <div className="flex flex-col gap-2 text-sm">
              <span className="font-medium text-zinc-300">{messages.events.timing}</span>
              <OptionPills
                name={EVENT_TIMING_MODE_FIELD}
                options={[
                  { value: "duration", label: messages.common.duration },
                  { value: "endTime", label: messages.events.endTime },
                ]}
                defaultValue={timingMode}
                onValueChange={(value) => {
                  if (value === "duration" || value === "endTime") {
                    setTimingMode(value);
                  }
                }}
              />
            </div>

            <fieldset disabled={timingMode !== "duration"} hidden={timingMode !== "duration"}>
              <DurationPartsFields
                hoursName={EVENT_DURATION_FIELDS.hours}
                minutesName={EVENT_DURATION_FIELDS.minutes}
                secondsName={EVENT_DURATION_FIELDS.seconds}
                defaultHours={values.durationHours}
                defaultMinutes={values.durationMinutes}
                defaultSeconds={values.durationSeconds}
                label={messages.common.duration}
                inputClassName={inputClassName}
              />
            </fieldset>

            <fieldset disabled={timingMode !== "endTime"} hidden={timingMode !== "endTime"}>
              <div key={endFieldsResetKey} className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-zinc-300">{messages.events.endDate}</span>
                  <DatePickerInput
                    name="endDate"
                    defaultValue={endFieldsCleared ? "" : values.endDate}
                    placeholder={messages.events.selectDate}
                    className={inputClassName}
                    toYear={eventDateToYear}
                  />
                </label>

                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-zinc-300">{messages.events.endTime}</span>
                  <TimePickerInput
                    name="endTime"
                    defaultValue={endFieldsCleared ? "" : values.endTime}
                    placeholder={messages.events.selectTime}
                    className={inputClassName}
                    clearable
                    onClear={() => {
                      setEndFieldsCleared(true);
                      setEndFieldsResetKey((current) => current + 1);
                    }}
                  />
                </label>
              </div>
            </fieldset>
          </div>

          <div className="flex flex-col gap-2 text-sm">
            <span className="font-medium text-zinc-300">{messages.events.intensity}</span>
            <OptionPills
              name="intensity"
              options={intensityOptions}
              defaultValue={values.intensity}
            />
          </div>
        </div>

        {selectedEventTypeId ? (
          <EventTypeMetricsSection
            key={selectedEventTypeId}
            eventTypeId={selectedEventTypeId}
            savedMetrics={
              isEdit && selectedEventTypeId === event.eventTypeId ? event.metrics : undefined
            }
            fieldsResetKey={`${metricFieldsResetKey}-${isEdit ? event.id : "create"}`}
            onMappingsChange={setMetricMappings}
            onLoadingChange={setMetricFieldsLoading}
            onLoadErrorChange={setMetricFieldsLoadError}
          />
        ) : null}

        {selectedEventTypeId ? (
          <EventItemsSection
            key={`${metricFieldsResetKey}-${isEdit ? event.id : "create"}-items`}
            eventTypeId={selectedEventTypeId}
            savedItems={
              isEdit && selectedEventTypeId === event.eventTypeId ? event.items : undefined
            }
            fieldsResetKey={`${metricFieldsResetKey}-${isEdit ? event.id : "create"}`}
            onCatalogChange={setItemCatalog}
            onLoadingChange={setItemFieldsLoading}
            onLoadErrorChange={setItemFieldsLoadError}
          />
        ) : null}

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-zinc-300">{messages.events.title}</span>
          <input
            name="title"
            defaultValue={values.title}
            placeholder={messages.events.titlePlaceholder}
            className={inputClassName}
          />
          <span className="text-xs text-zinc-500">
            {messages.events.maxCharacters(EVENT_TITLE_MAX_LENGTH)}
          </span>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-zinc-300">{messages.events.notes}</span>
          <textarea
            name="description"
            rows={3}
            defaultValue={values.description}
            placeholder={messages.events.notesPlaceholder}
            className={`${inputClassName} resize-y`}
          />
          <span className="text-xs text-zinc-500">
            {messages.events.maxCharacters(EVENT_DESCRIPTION_MAX_LENGTH)}
          </span>
        </label>

        <div className="flex flex-col gap-3 pt-1">
          <FormMessage
            error={clientError ?? state.error}
            success={onSuccess ? undefined : state.success}
          />
          <div className="flex sm:justify-end">
            <SubmitButton
              pending={isPending}
              pendingLabel={isEdit ? messages.events.saving : messages.events.adding}
            >
              {isEdit ? messages.events.saveChanges : messages.events.addEvent}
            </SubmitButton>
          </div>
        </div>
      </form>
    </>
  );
}

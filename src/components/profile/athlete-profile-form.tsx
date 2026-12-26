"use client";

import { format, isValid, parseISO } from "date-fns";
import { useActionState, useState } from "react";

import {
  updateAthleteProfileAction,
  type ProfileActionState,
} from "@/app/(authenticated)/athlete/[athleteId]/profile/actions";
import { FormMessage } from "@/components/admin/form-message";
import { SubmitButton } from "@/components/admin/submit-button";
import { DatePickerInput } from "@/components/date-picker-input";
import { FormSelect } from "@/components/form/form-select";
import { ATHLETE_NAME_MAX_LENGTH } from "@/lib/constants";
import { dateFnsLocale, datePickerDisplayFormat } from "@/lib/date-fns-locale";
import {
  canChangeProfileDateOfBirth,
  latestSelfAthleteBirthDate,
  SELF_ATHLETE_MIN_AGE_YEARS,
} from "@/lib/date-of-birth";
import type { AppLocale } from "@/lib/locale";
import { useAppLocale } from "@/lib/locale-context";
import { getMessages } from "@/lib/messages";
import {
  profileFieldControlName,
  profileFieldDisplayValue,
  profileFieldInputValue,
  profileFieldSavedName,
} from "@/lib/profile-field-form";
import type { AthleteAccessRole, AthleteProfileField } from "@/lib/types";

const initialState: ProfileActionState = {};

const inputClassName =
  "w-full rounded-xl border border-white/10 bg-[#1c222c] px-3 py-2.5 text-sm text-white focus:border-[#9ec9e8] focus:outline-none focus:ring-2 focus:ring-[#9ec9e8]/20 lg:py-3 lg:text-base";

type AthleteProfileFormProps = {
  athleteId: string;
  name: string;
  dateOfBirth: string;
  focusSportName: string;
  relationshipToAthlete: AthleteAccessRole;
  profileFields: AthleteProfileField[];
};

function fieldValuesFrom(fields: AthleteProfileField[]): Record<string, string> {
  return Object.fromEntries(fields.map((field) => [field.id, profileFieldInputValue(field)]));
}

function profileFieldsSignature(fields: AthleteProfileField[]): string {
  return fields.map((field) => `${field.id}=${profileFieldInputValue(field)}`).join("\n");
}

export function AthleteProfileForm({
  athleteId,
  name,
  dateOfBirth,
  focusSportName,
  relationshipToAthlete,
  profileFields,
}: AthleteProfileFormProps) {
  const [state, formAction] = useActionState(updateAthleteProfileAction, initialState);
  const [submittedState, setSubmittedState] = useState(state);
  const [editing, setEditing] = useState(false);
  const [saveSubmitted, setSaveSubmitted] = useState(false);
  const [savedValues, setSavedValues] = useState({ name, dateOfBirth });
  const [nameValue, setNameValue] = useState(name);
  const [dateOfBirthValue, setDateOfBirthValue] = useState(dateOfBirth);
  const [savedFieldValues, setSavedFieldValues] = useState(() => fieldValuesFrom(profileFields));
  const [fieldValues, setFieldValues] = useState(() => fieldValuesFrom(profileFields));
  const [savedFieldSignature, setSavedFieldSignature] = useState(() =>
    profileFieldsSignature(profileFields),
  );
  const locale = useAppLocale();
  const messages = getMessages(locale);
  const canChangeDateOfBirth = canChangeProfileDateOfBirth(relationshipToAthlete, dateOfBirth);
  const isAdultAthlete = relationshipToAthlete === "athlete" && canChangeDateOfBirth;
  const fieldSignature = profileFieldsSignature(profileFields);

  if (
    name !== savedValues.name ||
    dateOfBirth !== savedValues.dateOfBirth ||
    fieldSignature !== savedFieldSignature
  ) {
    const nextFieldValues = fieldValuesFrom(profileFields);
    setSavedValues({ name, dateOfBirth });
    setNameValue(name);
    setDateOfBirthValue(dateOfBirth);
    setSavedFieldSignature(fieldSignature);
    setSavedFieldValues(nextFieldValues);
    setFieldValues(nextFieldValues);
  }

  const fieldsDirty = profileFields.some(
    (field) => (fieldValues[field.id] ?? "") !== (savedFieldValues[field.id] ?? ""),
  );
  const isDirty =
    nameValue.trim() !== savedValues.name.trim() ||
    (canChangeDateOfBirth && dateOfBirthValue !== savedValues.dateOfBirth) ||
    fieldsDirty;

  const saveResult = saveSubmitted && state !== submittedState ? state : null;

  if (saveResult?.error) {
    setSaveSubmitted(false);
  }

  if (saveResult?.success && !isDirty) {
    setSaveSubmitted(false);
    setEditing(false);
  }

  function startEditing() {
    setSubmittedState(state);
    setEditing(true);
  }

  function handleSaveSubmit() {
    setSubmittedState(state);
    setSaveSubmitted(true);
  }

  function cancelEditing() {
    setNameValue(savedValues.name);
    setDateOfBirthValue(savedValues.dateOfBirth);
    setFieldValues(savedFieldValues);
    setSaveSubmitted(false);
    setEditing(false);
  }

  const displayLabels = {
    yes: messages.profile.yes,
    no: messages.profile.no,
  };

  const dateOfBirthLabel = savedValues.dateOfBirth
    ? formatProfileDateOfBirth(savedValues.dateOfBirth, locale)
    : "-";

  return (
    <section className="mt-6 rounded-2xl bg-[#171b22] px-4 py-5 sm:px-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-white">{messages.common.details}</h2>
        {editing ? (
          <button
            type="button"
            onClick={cancelEditing}
            className="text-sm font-medium text-zinc-300 transition hover:text-white"
          >
            {messages.common.cancel}
          </button>
        ) : (
          <button
            type="button"
            onClick={startEditing}
            aria-label={messages.common.edit}
            className="inline-flex items-center justify-center rounded-xl p-1.5 text-zinc-300 transition hover:bg-white/[0.04] hover:text-white"
          >
            <PencilIcon />
          </button>
        )}
      </div>

      {editing ? (
        <form action={formAction} onSubmit={handleSaveSubmit} className="mt-4 space-y-5">
          <input type="hidden" name="athleteId" value={athleteId} />
          <input type="hidden" name="relationshipToAthlete" value={relationshipToAthlete} />
          <input type="hidden" name="savedDateOfBirth" value={dateOfBirth} />
          <input type="hidden" name="savedAthleteName" value={name} />
          <FormMessage
            error={state !== submittedState ? state.error : undefined}
            success={state !== submittedState ? state.success : undefined}
          />

          <div className="flex flex-col gap-1 text-sm lg:text-base">
            <span className="font-medium text-zinc-300">{messages.profile.sport}</span>
            <p className="text-white">{focusSportName}</p>
          </div>

          <label className="flex flex-col gap-1 text-sm lg:text-base">
            <span className="font-medium text-zinc-300">{messages.onboarding.athleteName}</span>
            <input
              name="athleteName"
              required
              maxLength={ATHLETE_NAME_MAX_LENGTH}
              value={nameValue}
              onChange={(event) => setNameValue(event.target.value)}
              autoComplete="off"
              className={inputClassName}
            />
          </label>

          <label className="flex flex-col gap-1 text-sm lg:text-base">
            <span className="font-medium text-zinc-300">{messages.onboarding.dateOfBirth}</span>
            {canChangeDateOfBirth ? (
              <DatePickerInput
                name="dateOfBirth"
                value={dateOfBirthValue}
                onChange={setDateOfBirthValue}
                placeholder={messages.events.selectDate}
                className={inputClassName}
                disabledDates={{
                  after: isAdultAthlete ? latestSelfAthleteBirthDate() : new Date(),
                }}
              />
            ) : (
              <p className="text-white">{formatProfileDateOfBirth(dateOfBirth, locale)}</p>
            )}
            {isAdultAthlete ? (
              <span className="text-xs text-zinc-500 lg:text-sm">
                {messages.onboarding.minAgeHint(SELF_ATHLETE_MIN_AGE_YEARS)}
              </span>
            ) : null}
          </label>

          {profileFields.map((field) => (
            <ProfileFieldControl
              key={field.id}
              field={field}
              value={fieldValues[field.id] ?? ""}
              savedValue={profileFieldInputValue(field)}
              placeholder={messages.profile.selectValue}
              yesLabel={messages.profile.yes}
              noLabel={messages.profile.no}
              onChange={(nextValue) =>
                setFieldValues((current) => ({ ...current, [field.id]: nextValue }))
              }
            />
          ))}

          {isDirty ? (
            <div className="flex justify-end">
              <SubmitButton
                className="!w-auto px-3 py-1.5 text-xs sm:py-1.5"
                pendingLabel={messages.events.saving}
              >
                {messages.events.saveChanges}
              </SubmitButton>
            </div>
          ) : null}
        </form>
      ) : (
        <div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <ProfileValueTile
              label={messages.onboarding.athleteName}
              value={savedValues.name.trim() || "-"}
              onClick={startEditing}
            />
            <ProfileValueTile
              label={messages.onboarding.dateOfBirth}
              value={dateOfBirthLabel}
              onClick={startEditing}
            />
            {profileFields.map((field) => (
              <ProfileValueTile
                key={field.id}
                label={field.name}
                value={profileFieldDisplayValue(field, displayLabels)}
                onClick={startEditing}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function PencilIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11.7 4.3 15.7 8.3M4 16l.7-3.2L13.2 4.3a1.4 1.4 0 0 1 2 0l.5.5a1.4 1.4 0 0 1 0 2L7.2 15.3 4 16Z"
      />
    </svg>
  );
}

function ProfileValueTile({
  label,
  value,
  onClick,
}: {
  label: string;
  value: string;
  onClick: () => void;
}) {
  const empty = value === "-";

  return (
    <button
      type="button"
      onClick={onClick}
      className="min-w-0 rounded-xl bg-[#1c222c] px-3 py-3 text-left transition hover:bg-[#222833] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9ec9e8]/40"
    >
      <span className="block text-xs font-medium text-zinc-400">{label}</span>
      <span
        className={`mt-1 block truncate text-sm font-medium ${empty ? "text-zinc-500" : "text-white"}`}
      >
        {value}
      </span>
    </button>
  );
}

function ProfileFieldControl({
  field,
  value,
  savedValue,
  placeholder,
  yesLabel,
  noLabel,
  onChange,
}: {
  field: AthleteProfileField;
  value: string;
  savedValue: string;
  placeholder: string;
  yesLabel: string;
  noLabel: string;
  onChange: (value: string) => void;
}) {
  const catalogOptions =
    field.options?.map((option) => ({ value: option.value, label: option.name })) ?? [];
  const options =
    catalogOptions.length > 0
      ? catalogOptions
      : field.valueType === "boolean"
        ? [
            { value: "true", label: yesLabel },
            { value: "false", label: noLabel },
          ]
        : [];
  const useSelect = options.length > 0;

  return (
    <label className="flex flex-col gap-1 text-sm lg:text-base">
      <span className="font-medium text-zinc-300">{field.name}</span>
      <input type="hidden" name={profileFieldSavedName(field)} value={savedValue} />
      {useSelect ? (
        <FormSelect
          name={profileFieldControlName(field)}
          value={value}
          placeholder={placeholder}
          className={inputClassName}
          options={options}
          onValueChange={onChange}
        />
      ) : (
        <input
          name={profileFieldControlName(field)}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          inputMode={field.valueType === "number" ? "numeric" : "text"}
          maxLength={field.valueType === "text" ? 100 : undefined}
          autoComplete="off"
          className={inputClassName}
        />
      )}
      {field.description ? (
        <span className="text-xs text-zinc-500 lg:text-sm">{field.description}</span>
      ) : null}
    </label>
  );
}

function formatProfileDateOfBirth(value: string, locale: AppLocale): string {
  const parsed = parseISO(value);

  if (!isValid(parsed)) {
    return value;
  }

  return format(parsed, datePickerDisplayFormat(locale, false), {
    locale: dateFnsLocale(locale),
  });
}

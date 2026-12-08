"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ChangeEvent,
} from "react";
import { createPortal } from "react-dom";

import { CheckIcon } from "@/components/check-icon";
import { useListboxKeyboard } from "@/components/listbox-keyboard";

export type FormSelectOption = {
  value: string;
  label: string;
};

export type FormSelectGroup = {
  label: string;
  options: FormSelectOption[];
};

const HIDDEN_MENU_STYLE: CSSProperties = {
  position: "fixed",
  left: 0,
  top: 0,
  width: 0,
  visibility: "hidden",
  zIndex: 60,
};

function overlayMenuStyle(trigger: HTMLElement): CSSProperties {
  const rect = trigger.getBoundingClientRect();
  const menuMaxHeight = 240;
  const spaceBelow = window.innerHeight - rect.bottom - 12;
  const spaceAbove = rect.top - 12;
  const openUp = spaceBelow < 160 && spaceAbove > spaceBelow;
  const maxHeight = Math.min(menuMaxHeight, openUp ? spaceAbove : spaceBelow);

  return {
    position: "fixed",
    left: rect.left,
    width: rect.width,
    top: openUp ? rect.top - maxHeight - 4 : rect.bottom + 4,
    maxHeight,
    visibility: "visible",
    zIndex: 60,
  };
}

type FormSelectProps = {
  name?: string;
  options?: FormSelectOption[];
  groups?: FormSelectGroup[];
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
  onChange?: (value: string) => void;
  onValueChange?: (value: string) => void;
};

function flattenOptions(
  options: FormSelectOption[] | undefined,
  groups: FormSelectGroup[] | undefined,
): FormSelectOption[] {
  if (options) {
    return options;
  }

  return groups?.flatMap((group) => group.options) ?? [];
}

export function FormSelect({
  name,
  options,
  groups,
  value,
  defaultValue = "",
  placeholder = "Select",
  className = "",
  required = false,
  onChange,
  onValueChange,
}: FormSelectProps) {
  const listboxId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const currentValue = isControlled ? value : uncontrolledValue;
  const [menuStyle, setMenuStyle] = useState<CSSProperties>(HIDDEN_MENU_STYLE);
  const closeListbox = useCallback(() => setOpen(false), []);

  function placeMenu() {
    if (triggerRef.current) {
      setMenuStyle(overlayMenuStyle(triggerRef.current));
    }
  }

  const allOptions = flattenOptions(options, groups);
  const selectedOption = allOptions.find((option) => option.value === currentValue);
  const displayLabel = selectedOption?.label ?? placeholder;

  function selectOption(nextValue: string) {
    if (!isControlled) {
      setUncontrolledValue(nextValue);
    }

    onChange?.(nextValue);
    onValueChange?.(nextValue);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleNativeSelectChange(event: ChangeEvent<HTMLSelectElement>) {
    selectOption(event.currentTarget.value);
  }

  useListboxKeyboard({
    open,
    listRef,
    triggerRef,
    onClose: closeListbox,
  });

  useLayoutEffect(() => {
    if (!open) {
      return;
    }

    function updatePosition() {
      const trigger = triggerRef.current;
      if (!trigger) {
        return;
      }

      setMenuStyle(overlayMenuStyle(trigger));
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: MouseEvent) {
      const target = event.target;

      if (!(target instanceof Node)) {
        return;
      }

      if (triggerRef.current?.contains(target) || listRef.current?.contains(target)) {
        return;
      }

      setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [open]);

  function renderOption(option: FormSelectOption) {
    const selected = option.value === currentValue;

    return (
      <button
        key={option.value}
        type="button"
        role="option"
        aria-selected={selected}
        tabIndex={-1}
        onClick={() => {
          selectOption(option.value);
        }}
        className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm transition hover:bg-white/5 ${
          selected ? "bg-white/5 text-white" : "text-zinc-300"
        }`}
      >
        <span>{option.label}</span>
        {selected ? <CheckIcon /> : null}
      </button>
    );
  }

  const menu =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={listRef}
            id={listboxId}
            role="listbox"
            style={menuStyle}
            className="scheme-dark fixed overflow-y-auto rounded-xl border border-white/10 bg-[#1c222c] py-1 shadow-[0_20px_45px_rgba(0,0,0,0.45)]"
          >
            {groups
              ? groups.map((group) => (
                  <div key={group.label}>
                    <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">
                      {group.label}
                    </p>
                    {group.options.map((option) => renderOption(option))}
                  </div>
                ))
              : options?.map((option) => renderOption(option))}
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <span className="relative block">
        {/* First labelable control, so a parent label opens this menu instead of the native select. */}
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          onClick={() => {
            if (!open) {
              placeMenu();
            }

            setOpen((current) => !current);
          }}
          onKeyDown={(event) => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
              return;
            }

            event.preventDefault();

            if (!open) {
              placeMenu();
              setOpen(true);
            }
          }}
          className={`flex w-full items-center justify-between gap-3 text-left ${className}`}
        >
          <span className={selectedOption ? "text-white" : "text-zinc-500"}>{displayLabel}</span>
          <ChevronIcon open={open} />
        </button>
        {name ? (
          <select
            name={name}
            value={currentValue}
            required={required}
            onChange={handleNativeSelectChange}
            onInvalid={() => {
              triggerRef.current?.focus();
            }}
            tabIndex={-1}
            aria-hidden="true"
            className="pointer-events-none sr-only"
          >
            <option value="">{placeholder}</option>
            {allOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ) : null}
      </span>
      {menu}
    </>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={`h-4 w-4 shrink-0 text-zinc-400 transition ${open ? "rotate-180" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m6 8 4 4 4-4" />
    </svg>
  );
}

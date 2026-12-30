"use client";

import { useId } from "react";

export type Options = Record<string, string | number>;
export type Control = { name: string; label: string } & (
  | { kind: "range"; min: number; max: number; step: number; value: number; unit?: string }
  | { kind: "choice"; options: readonly (readonly [value: string, label: string])[]; value: string }
);

export function Controls({
  controls,
  options,
  onChange,
}: {
  controls: readonly Control[];
  options: Options;
  onChange: (name: string, value: string | number) => void;
}) {
  return controls.map((control) =>
    control.kind === "range" ? (
      <Slider key={control.name} {...control} value={Number(options[control.name])} onChange={(v) => onChange(control.name, v)} />
    ) : (
      <Choice key={control.name} {...control} value={String(options[control.name])} onChange={(v) => onChange(control.name, v)} />
    ),
  );
}

type SliderProps = {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit?: string;
  onChange: (value: number) => void;
};

export function Slider({ label, min, max, step, value, unit = "", onChange }: SliderProps) {
  const id = useId();
  const text = `${value.toLocaleString("en")}${unit && ` ${unit}`}`;
  return (
    <div data-needs-js className="min-w-56 flex-1">
      <label htmlFor={id} className="flex justify-between gap-3">
        <span className="font-semibold">{label}</span>
        <span aria-hidden="true" className="whitespace-nowrap tabular-nums">{text}</span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={text}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        className="slider"
      />
    </div>
  );
}

type ChoiceProps = {
  label: string;
  options: readonly (readonly [value: string, label: string])[];
  value: string;
  onChange: (value: string) => void;
};

export function Choice({ label, options, value, onChange }: ChoiceProps) {
  const name = useId();
  return (
    <fieldset data-needs-js>
      <legend className="font-semibold">{label}</legend>
      <div className="mt-1 flex w-fit flex-wrap border-2 border-current">
        {options.map(([option, text]) => (
          <label
            key={option}
            className="tap cursor-pointer justify-center px-4 transition-colors duration-(--hover) has-checked:bg-ink has-checked:font-semibold has-checked:text-page has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-current"
          >
            <input
              type="radio"
              name={name}
              checked={option === value}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

import { Children, type ReactNode, useId } from "react";

/** Radio buttons and CSS, so it switches without JavaScript. */
export function Tabs({ labels, children }: { labels: string[]; children: ReactNode }) {
  const name = useId();
  return (
    <div className="tabs relative min-w-0 bg-box">
      <div role="radiogroup" aria-label="Version" className="flex bg-box text-box-ink">
        {labels.map((label, i) => (
          <label
            key={label}
            className="tap cursor-pointer px-4 font-semibold has-checked:bg-tape has-checked:text-tape-ink has-focus-visible:outline-3 has-focus-visible:-outline-offset-6 has-focus-visible:outline-current"
          >
            <input type="radio" name={name} defaultChecked={i === 0} data-tab={i} className="sr-only" />
            {label}
          </label>
        ))}
      </div>
      {Children.toArray(children)
        .filter((child) => typeof child !== "string")
        .map((child, i) => (
          <div key={i} data-panel={i}>
            {child}
          </div>
        ))}
    </div>
  );
}

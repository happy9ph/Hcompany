import { useId } from "react";
import { cn } from "@/lib/cn.js";
const input = "tap w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-svc aria-[invalid=true]:border-red-500 disabled:opacity-60";
export function Field({ label, hint, error, required, children, className }) {
  const id = useId();
  const described = [hint && `${id}-h`, error && `${id}-e`].filter(Boolean).join(" ") || undefined;
  const child = children({ id, "aria-describedby": described, "aria-invalid": error ? true : undefined, required });
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-medium text-ink">{label}{required && <span className="text-red-600" aria-hidden> *</span>}</label>
      {child}
      {hint && !error && <p id={`${id}-h`} className="text-xs text-ink-soft">{hint}</p>}
      {error && <p id={`${id}-e`} role="alert" className="text-xs text-red-700 dark:text-red-300">{error}</p>}
    </div>
  );
}
export const TextInput = ({ className, ...p }) => <input className={cn(input, className)} {...p} />;
export const TextArea = ({ className, ...p }) => <textarea rows={4} className={cn(input, "resize-y", className)} {...p} />;
export const Select = ({ className, children, ...p }) => <select className={cn(input, "appearance-none bg-no-repeat pr-9", className)} {...p}>{children}</select>;
export function Check({ label, ...p }) {
  return <label className="flex items-start gap-3 text-sm text-ink cursor-pointer"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--svc)]" {...p} /><span>{label}</span></label>;
}

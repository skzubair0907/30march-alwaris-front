import type { ReactNode } from "react";

export function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 ${className ?? ""}`}>
      <label className="block min-w-0 text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <div className="mt-1 min-w-0 [&>*]:min-w-0">{children}</div>
    </div>
  );
}

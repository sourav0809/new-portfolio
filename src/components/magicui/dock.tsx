import { cn } from "@/lib/utils";
import React from "react";

export interface DockProps {
  className?: string;
  children: React.ReactNode;
}

const Dock = React.forwardRef<HTMLDivElement, DockProps>(({ className, children }, ref) => (
  <div
    ref={ref}
    className={cn("mx-auto flex h-full w-max items-center rounded-full border p-2", className)}
  >
    {children}
  </div>
));

Dock.displayName = "Dock";

export interface DockIconProps {
  className?: string;
  children?: React.ReactNode;
}

/** Fixed-size slot for one dock button (no hover magnification). */
const DockIcon = ({ className, children }: DockIconProps) => (
  <div className={cn("flex size-10 items-center justify-center rounded-full", className)}>
    {children}
  </div>
);

DockIcon.displayName = "DockIcon";

export { Dock, DockIcon };

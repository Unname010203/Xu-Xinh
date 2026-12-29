import type { ElementType, HTMLAttributes, ReactNode } from "react";
import {
  ArrowRight,
  CircleAlert,
  Coins,
  PiggyBank,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { Button } from "./Button";
import { cn } from "./cn";

export type CardValueTone = "default" | "on-primary" | "error";

const VALUE_TONE_CLASSES: Record<CardValueTone, string> = {
  default: "text-on-surface",
  "on-primary": "text-on-primary",
  error: "text-error",
};

const STATUS_BADGE_BASE =
  "inline-flex items-center gap-gutter-xs rounded-full px-gutter-sm py-gutter-xs text-label-md font-medium shrink-0";

export function FeaturedOrangeCard({
  title,
  value,
  description,
  icon,
  className,
  ...rest
}: Omit<HTMLAttributes<HTMLElement>, "title"> & {
  title?: ReactNode;
  value?: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
}) {
  const Icon = icon ?? Coins;
  return (
    <article
      {...rest}
      className={cn(
        "gap-gutter-md bg-primary from-primary-start to-primary-end p-gutter-lg text-on-primary shadow-elevation-2 relative flex flex-col justify-between overflow-hidden rounded-2xl bg-linear-to-br",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in srgb, currentColor 28%, transparent) 1.5px, transparent 1.5px)",
          backgroundSize: "14px 14px",
        }}
      />
      <header className="gap-gutter-sm relative z-10 flex items-center justify-between">
        <h3 className="text-title-lg text-on-primary font-medium">{title}</h3>
        <Icon
          className="text-on-primary size-5.5 shrink-0"
          aria-hidden="true"
        />
      </header>
      <div className="gap-gutter-xs relative z-10 flex flex-col">
        <p className="text-headline-lg text-on-primary font-light tabular-nums">
          {value}
        </p>
        {description != null && (
          <p className="text-body-md text-on-primary font-normal">
            {description}
          </p>
        )}
      </div>
    </article>
  );
}

export function ActionCard({
  title,
  description,
  badge,
  defaultBadgeLabel,
  actionLabel,
  onAction,
  href,
  className,
  ...rest
}: Omit<HTMLAttributes<HTMLElement>, "title"> & {
  title?: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
  defaultBadgeLabel?: string;
  actionLabel: ReactNode;
  onAction?: () => void;
  href?: string;
}) {
  const resolvedBadge =
    badge === undefined ? (
      <span className="gap-gutter-xs bg-primary-soft px-gutter-sm py-gutter-xs text-label-md text-on-primary-soft inline-flex items-center rounded-full font-medium">
        <Coins className="size-4 shrink-0" aria-hidden="true" />
        <span>{defaultBadgeLabel ?? "+20 Xu"}</span>
      </span>
    ) : (
      badge
    );

  const primaryLinkClasses =
    "inline-flex min-h-11 items-center justify-center gap-gutter-sm rounded-full bg-primary from-primary-start to-primary-end bg-linear-to-r px-gutter-lg py-gutter-sm text-label-lg font-medium text-on-primary shadow-elevation-1 transition-opacity duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) hover:opacity-90 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none";

  return (
    <article
      {...rest}
      className={cn(
        "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-elevation-2 flex flex-col justify-between rounded-xl border",
        className,
      )}
    >
      <div className="gap-gutter-sm flex flex-col">
        <header className="gap-gutter-sm flex items-center justify-between">
          <h3 className="text-title-lg text-on-surface font-medium">{title}</h3>
          {resolvedBadge}
        </header>
        {description != null && (
          <p className="text-body-md text-on-surface-variant font-normal">
            {description}
          </p>
        )}
      </div>
      <footer className="gap-gutter-sm flex items-center justify-end">
        {href ? (
          <a href={href} onClick={onAction} className={primaryLinkClasses}>
            <span>{actionLabel}</span>
            <ArrowRight className="size-4.5 shrink-0" aria-hidden="true" />
          </a>
        ) : (
          <Button variant="primary" onClick={onAction} showArrow>
            {actionLabel}
          </Button>
        )}
      </footer>
    </article>
  );
}

export function InteractiveCard({
  title,
  subtitle,
  description,
  icon,
  href,
  className,
  ...rest
}: Omit<HTMLAttributes<HTMLElement>, "title"> & {
  title?: ReactNode;
  subtitle?: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  href?: string;
}) {
  const Icon = icon ?? PiggyBank;
  const Root = "a" as ElementType;
  return (
    <Root
      {...rest}
      href={href ?? "#bai-hoc"}
      className={cn(
        "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg hover:bg-surface-container-low focus-visible:ring-primary shadow-elevation-2 flex flex-col justify-between rounded-xl border transition-colors duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) focus-visible:ring-2 focus-visible:outline-none",
        className,
      )}
    >
      <header className="gap-gutter-md flex items-center">
        <div className="bg-primary-soft text-on-primary-soft flex size-11 shrink-0 items-center justify-center rounded-full">
          <Icon className="size-5.5 shrink-0" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-title-lg text-on-surface font-medium">{title}</h3>
          {subtitle != null && (
            <p className="text-body-md text-on-surface-variant font-normal">
              {subtitle}
            </p>
          )}
        </div>
      </header>
      {description != null && (
        <div>
          <p className="text-body-md text-on-surface-variant font-normal">
            {description}
          </p>
        </div>
      )}
    </Root>
  );
}

export function MetricCard({
  isOutlined,
  title,
  subtitle,
  description,
  value,
  valueSuffix,
  valueTone,
  badge,
  className,
  ...rest
}: Omit<HTMLAttributes<HTMLElement>, "title"> & {
  isOutlined: boolean;
  title?: ReactNode;
  subtitle?: ReactNode;
  description?: ReactNode;
  value?: ReactNode;
  valueSuffix?: ReactNode;
  valueTone?: CardValueTone;
  badge?: ReactNode;
}) {
  const resolvedTone = valueTone ?? (isOutlined ? "error" : "default");

  const defaultBadge = isOutlined ? (
    <span
      className={cn(
        STATUS_BADGE_BASE,
        "bg-error-container text-on-error-container",
      )}
    >
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
      <span>Vượt ngân sách</span>
    </span>
  ) : (
    <span
      className={cn(
        STATUS_BADGE_BASE,
        "bg-warning-container text-on-warning-container",
      )}
    >
      <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
      <span>Sắp vượt ngân sách</span>
    </span>
  );
  const resolvedBadge = badge === undefined ? defaultBadge : badge;

  return (
    <article
      {...rest}
      className={cn(
        "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-elevation-2 flex flex-col justify-between rounded-2xl border",
        className,
      )}
    >
      <header className="gap-gutter-sm flex items-start justify-between">
        <div>
          <h3 className="text-title-lg text-on-surface font-medium">{title}</h3>
          {subtitle != null && (
            <p className="text-body-md text-on-surface-variant font-normal">
              {subtitle}
            </p>
          )}
        </div>
        {resolvedBadge}
      </header>
      <div className="gap-gutter-xs flex flex-col">
        <p
          className={cn(
            "text-headline-lg font-light tabular-nums",
            VALUE_TONE_CLASSES[resolvedTone],
          )}
        >
          {value}
          {valueSuffix != null && (
            <>
              {" "}
              <span className="text-title-md text-on-surface-variant">
                {valueSuffix}
              </span>
            </>
          )}
        </p>
        {description != null && (
          <p className="text-body-md text-on-surface-variant font-normal">
            {description}
          </p>
        )}
      </div>
    </article>
  );
}

import type { HTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ActionCard,
  FeaturedOrangeCard,
  InteractiveCard,
  MetricCard,
  type CardValueTone,
} from "./cardVariants.tsx";

export type { CardValueTone };

export type CardVariant =
  | "featured-orange"
  | "elevated"
  | "outlined"
  | "action"
  | "interactive";

interface CardDefaults {
  title: string;
  subtitle?: string;
  description?: string;
  value?: string;
  valueSuffix?: string;
  badgeLabel?: string;
  actionLabel?: string;
}

const DEFAULTS: Record<CardVariant, CardDefaults> = {
  "featured-orange": {
    title: "Tổng chi tuần này",
    value: "640.000đ",
    description: "Thấp hơn 12% so với tuần trước.",
  },
  elevated: {
    title: "Ngân sách ăn uống",
    subtitle: "Tuần 2 • Tháng 12",
    value: "850.000đ",
    valueSuffix: "/ 1.000.000đ",
    description: "Còn lại 150.000đ cho 3 ngày cuối tuần.",
  },
  outlined: {
    title: "Chi tiêu giải trí",
    subtitle: "Tháng 12",
    value: "620.000đ",
    valueSuffix: "/ 500.000đ",
    description: "Đã vượt 120.000đ so với kế hoạch.",
  },
  action: {
    title: "Quy tắc 50/30/20 cho sinh viên",
    description:
      "Cách chia tiền trợ cấp và tiền làm thêm thành 3 nhóm rõ ràng mà vẫn thoải mái đi chơi cùng bạn bè.",
    badgeLabel: "+20 Xu",
    actionLabel: "Đọc bài học",
  },
  interactive: {
    title: "Quỹ dự phòng nhỏ",
    subtitle: "Bài học 3 phút",
    description:
      "Nhấn để mở chi tiết cách tích lũy quỹ khẩn cấp từ 10.000đ mỗi ngày.",
  },
};

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Biến thể thẻ theo Stitch; mặc định `elevated`. */
  variant?: CardVariant;
  title?: ReactNode;
  subtitle?: ReactNode;
  description?: ReactNode;
  /** Giá trị lớn (số tiền) cho featured/elevated/outlined. */
  value?: ReactNode;
  /** Phần sau dấu "/" của hạn mức, ví dụ "/ 1.000.000đ". */
  valueSuffix?: ReactNode;
  valueTone?: CardValueTone;
  /**
   * Thay badge mặc định. Truyền `null` để bỏ badge; bỏ trống để dùng badge
   * mặc định (cảnh báo/lỗi cho elevated/outlined, "+20 Xu" cho action).
   */
  badge?: ReactNode;
  /** Icon góc phải (featured: mặc định `Coins`) hoặc chip tròn (interactive: `PiggyBank`). */
  icon?: LucideIcon;
  /** Nhãn nút hành động cho biến thể `action`. */
  actionLabel?: ReactNode;
  onAction?: () => void;
  /** Liên kết cho `interactive` (mặc định `#bai-hoc`) hoặc `action`. */
  href?: string;
}

/**
 * Thẻ Bento theo Stitch:
 * - featured-orange: gradient hồng → cam + họa tiết chấm bi (color-mix).
 * - elevated / outlined: thẻ trắng viền mảnh kèm badge cảnh báo/lỗi.
 * - action: thẻ bài học có nút "Đọc bài học".
 * - interactive: thẻ liên kết có chip icon và hover đổi nền.
 */
export function Card({
  variant = "elevated",
  title,
  subtitle,
  description,
  value,
  valueSuffix,
  valueTone,
  badge,
  icon,
  actionLabel,
  onAction,
  href,
  className,
  ...rest
}: CardProps) {
  const copy = DEFAULTS[variant];
  const resolvedTitle = title ?? copy.title;
  const resolvedSubtitle = subtitle ?? copy.subtitle;
  const resolvedDescription = description ?? copy.description;
  const resolvedValue = value ?? copy.value;
  const resolvedValueSuffix = valueSuffix ?? copy.valueSuffix;
  const resolvedActionLabel = actionLabel ?? copy.actionLabel ?? "Đọc bài học";

  if (variant === "featured-orange") {
    return (
      <FeaturedOrangeCard
        {...rest}
        title={resolvedTitle}
        value={resolvedValue}
        description={resolvedDescription}
        icon={icon}
        className={className}
      />
    );
  }

  if (variant === "action") {
    return (
      <ActionCard
        {...rest}
        title={resolvedTitle}
        description={resolvedDescription}
        badge={badge}
        defaultBadgeLabel={copy.badgeLabel}
        actionLabel={resolvedActionLabel}
        onAction={onAction}
        href={href}
        className={className}
      />
    );
  }

  if (variant === "interactive") {
    return (
      <InteractiveCard
        {...rest}
        title={resolvedTitle}
        subtitle={resolvedSubtitle}
        description={resolvedDescription}
        icon={icon}
        href={href}
        className={className}
      />
    );
  }

  return (
    <MetricCard
      {...rest}
      isOutlined={variant === "outlined"}
      title={resolvedTitle}
      subtitle={resolvedSubtitle}
      description={resolvedDescription}
      value={resolvedValue}
      valueSuffix={resolvedValueSuffix}
      valueTone={valueTone}
      badge={badge}
      className={className}
    />
  );
}

type Props = { avatar: string; color: string; size?: "sm" | "md" | "lg"; label?: string };

const sizes = { sm: "size-8 text-base", md: "size-12 text-2xl", lg: "size-20 text-4xl" };

export function Avatar({ avatar, color, size = "md", label }: Props) {
  return (
    <span
      role="img"
      aria-label={label}
      className={`${sizes[size]} inline-flex shrink-0 items-center justify-center rounded-full ring-2`}
      style={{ backgroundColor: `${color}22`, ["--tw-ring-color" as string]: color }}
    >
      {avatar}
    </span>
  );
}

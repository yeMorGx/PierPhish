type PersonAvatarProps = {
  avatar?: string | null;
  className?: string;
  name: string;
  size?: "sm" | "md" | "lg";
};

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "?"
  );
}

export function PersonAvatar({
  avatar,
  className = "",
  name,
  size = "md",
}: PersonAvatarProps) {
  const dimensions = { sm: 34, md: 42, lg: 56 }[size];

  return (
    <span
      className={`person-avatar person-avatar-${size} ${className}`.trim()}
      aria-hidden="true"
    >
      {avatar ? (
        <img
          className="size-full object-cover"
          src={avatar}
          alt=""
          width={dimensions}
          height={dimensions}
          loading="lazy"
          decoding="async"
        />
      ) : (
        initials(name)
      )}
    </span>
  );
}

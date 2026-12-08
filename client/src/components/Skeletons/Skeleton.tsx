import clsx from "clsx";

const TONES = {
  /** On white cards. */
  light: "bg-beige-100",
  /** On beige panels, where the light tone would vanish. */
  muted: "bg-beige-500/25",
  /** On the dark grey cards. */
  dark: "bg-grey-500/50",
};

/**
 * A grey placeholder shaped like the content that is loading. Purely visual:
 * wrap a group of them in an element with role="status" and a label.
 */
export function Skeleton({
  className,
  tone = "light",
}: {
  className?: string;
  tone?: keyof typeof TONES;
}) {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        "block rounded-md motion-safe:animate-pulse",
        TONES[tone],
        className,
      )}
    />
  );
}

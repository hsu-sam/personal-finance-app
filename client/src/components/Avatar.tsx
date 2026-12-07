import clsx from "clsx";
import { THEME_COLORS, THEMES } from "../utils/theme";

// The sample data refers to "./assets/images/avatars/<file>.jpg"; Vite serves
// those files from src/assets, so they are looked up by file name.
const AVATARS = import.meta.glob<string>("../assets/images/avatars/*.jpg", {
  query: "?url",
  import: "default",
  eager: true,
});
const avatarByFile = new Map(
  Object.entries(AVATARS).map(([path, url]) => [path.split("/").pop(), url]),
);

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

// Light themes are left out so the white initials stay readable.
const LIGHT_THEMES = new Set<string>([
  THEMES.Yellow,
  THEMES.Cyan,
  THEMES["Navy Grey"],
]);
const AVATAR_COLORS = THEME_COLORS.filter((color) => !LIGHT_THEMES.has(color));

// The same name always gets the same colour.
const colourFor = (name: string) => {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

interface AvatarProps {
  name: string;
  avatar?: string;
  /** Overrides the colour picked from the name. */
  color?: string;
  className?: string;
}

/** A decorative picture: the name is always shown next to it. */
export default function Avatar({
  name,
  avatar,
  color,
  className,
}: AvatarProps) {
  const src = avatar && avatarByFile.get(avatar.split("/").pop());
  const classes = clsx("size-400 shrink-0 rounded-full", className);

  if (src)
    return <img src={src} alt="" className={clsx(classes, "object-cover")} />;

  return (
    <span
      aria-hidden="true"
      className={clsx(
        classes,
        "flex items-center justify-center text-preset-5-bold text-white",
      )}
      style={{ backgroundColor: color ?? colourFor(name) }}
    >
      {initials(name)}
    </span>
  );
}

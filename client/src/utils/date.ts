const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(date: string | Date): string {
  return dateFormatter.format(date instanceof Date ? date : new Date(date));
}

export function formatClockTime(
  value: string | number | Date,
  timeFormat: string,
) {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: timeFormat !== "24",
  }).format(date);
}

export function formatDateAndTime(
  value: string | number | Date,
  timeFormat: string,
) {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);

  const formattedTime = formatClockTime(date, timeFormat);
  return formattedTime
    ? `${formattedDate}, ${formattedTime}`
    : formattedDate;
}

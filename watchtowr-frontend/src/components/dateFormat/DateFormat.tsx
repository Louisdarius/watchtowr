import {
  formatDistanceToNow,
  differenceInDays,
  differenceInWeeks,
  differenceInMonths,
  differenceInYears,
  parseISO,
} from "date-fns";

export const FormatDueDate = (DueDate: string | Date): string => {
  const date = typeof DueDate === "string" ? parseISO(DueDate) : DueDate;
  const now = new Date();

  const daysDiff = differenceInDays(date, now);
  const weeksDiff = differenceInWeeks(date, now);
  const monthsDiff = differenceInMonths(date, now);
  const yearsDiff = differenceInYears(date, now);

  if (yearsDiff >= 2) return `Due in ${yearsDiff} years`;
  if (yearsDiff === 1) return `Due in 1 year`;

  if (monthsDiff >= 2) return `Due in ${monthsDiff} months`;
  if (monthsDiff === 1) return `Due in 1 month`;

  if (weeksDiff >= 2) return `Due in ${weeksDiff} weeks`;
  if (weeksDiff === 1) return `Due in 1 week`;

  if (daysDiff >= 2) return `Due in ${daysDiff} days`;
  if (daysDiff === 1) return `Due in 1 day`;

  if (daysDiff === 0) return `Due today`;

  // Handle past dates
  if (daysDiff === -1) return `Due 1 day ago`;
  if (daysDiff < -1 && daysDiff > -7)
    return `Due ${Math.abs(daysDiff)} days ago`;
  if (weeksDiff === -1) return `Due 1 week ago`;
  if (weeksDiff < -1 && weeksDiff > -4)
    return `Due ${Math.abs(weeksDiff)} weeks ago`;
  if (monthsDiff === -1) return `Due 1 month ago`;
  if (monthsDiff < -1 && monthsDiff > -12)
    return `Due ${Math.abs(monthsDiff)} months ago`;
  if (yearsDiff === -1) return `Due 1 year ago`;
  if (yearsDiff < -1) return `Due ${Math.abs(yearsDiff)} years ago`;

  return formatDistanceToNow(date, { addSuffix: true });
};

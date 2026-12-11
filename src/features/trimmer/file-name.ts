/** "holiday.mov" → "holiday-trimmed.mp4" */
export function trimmedName(original: string): string {
  return `${original.replace(/(?<=.)\.[^.]*$/, "")}-trimmed.mp4`;
}

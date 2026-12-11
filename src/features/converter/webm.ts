export const isWebm = ({ name, type }: Pick<File, "name" | "type">) => /\.webm$/i.test(name) || type.startsWith("video/webm");

/** "holiday.webm" → "holiday.mp4" */
export const mp4Name = (original: string) => `${original.replace(/(?<=.)\.webm$/i, "")}.mp4`;

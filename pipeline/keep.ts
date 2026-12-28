import { readFile, writeFile } from "node:fs/promises";

/** Writes a file only if that changes it: what is made from it, and its copies elsewhere, are told by its time whether they are still right. */
export async function keep(file: string, data: Buffer | string) {
  const now = Buffer.from(data), was = await readFile(file).catch(() => null);
  if (!was?.equals(now)) await writeFile(file, now);
}

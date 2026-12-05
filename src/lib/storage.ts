import { promises as fs } from "fs";
import path from "path";

const ROOT = path.resolve(process.cwd(), "storage");

function resolveKey(key: string) {
  const full = path.resolve(ROOT, key);
  if (!full.startsWith(ROOT + path.sep)) throw new Error("Invalid storage key");
  return full;
}

export const storage = {
  async save(key: string, data: Buffer) {
    const full = resolveKey(key);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, data);
  },
  async read(key: string) {
    return fs.readFile(resolveKey(key));
  },
  async remove(key: string) {
    await fs.rm(resolveKey(key), { force: true });
  },
};
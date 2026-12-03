import "dotenv/config";
import * as readline from "node:readline";
import { stdin as input, stdout as output } from "node:process";
import { PrismaClient } from "@/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "@/lib/auth/password";

let prisma: PrismaClient | undefined;

function question(rl: readline.Interface, prompt: string): Promise<string> {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

function promptPassword(rl: readline.Interface, prompt: string): Promise<string> {
  if (!input.isTTY || !output.isTTY) return question(rl, `${prompt} `);

  return new Promise((resolve, reject) => {
    let value = "";
    let settled = false;

    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      input.off("data", onData);
      input.setRawMode(false);
      input.pause();
      rl.resume();
      output.write("\n");
      if (error) reject(error);
      else resolve(value);
    };

    const onData = (chunk: Buffer) => {
      for (const byte of chunk) {
        if (byte === 3) {
          finish(new Error("Cancelled"));
          return;
        }
        if (byte === 13 || byte === 10) {
          finish();
          return;
        }
        if (byte === 8 || byte === 127) {
          value = value.slice(0, -1);
        } else if (byte >= 32) {
          value += String.fromCharCode(byte);
        }
      }
    };

    output.write(prompt);
    rl.pause();
    input.setRawMode(true);
    input.resume();
    input.on("data", onData);
  });
}

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    const name = (await question(rl, "Name: ")).trim();
    const email = (await question(rl, "Email: ")).trim().toLowerCase();
    const password = await promptPassword(rl, "Password: ");
    const confirmation = await promptPassword(rl, "Confirm password: ");

    if (name.length < 2) throw new Error("Name must be at least 2 characters.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Enter a valid email address.");
    }
    if (password.length < 8) throw new Error("Password must be at least 8 characters.");
    if (password !== confirmation) throw new Error("Passwords do not match.");

    prisma = new PrismaClient({
      adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
    });

    let existing: number;
    try {
      existing = await prisma.user.count({ where: { platformRole: "SUPER_ADMIN" } });
    } catch {
      throw new Error("Unable to check for an existing SUPER_ADMIN account.");
    }
    if (existing > 0) throw new Error("A SUPER_ADMIN account already exists.");

    const passwordHash = await hashPassword(password);
    let user;
    try {
      user = await prisma.user.create({
        data: { name, email, passwordHash, platformRole: "SUPER_ADMIN" },
        select: { id: true, name: true, email: true },
      });
    } catch {
      throw new Error("Unable to create the SUPER_ADMIN account. The email may already be in use.");
    }
    console.log(`Created SUPER_ADMIN ${user.email} (${user.id}).`);
  } finally {
    rl.close();
    if (input.isTTY) input.setRawMode(false);
    if (prisma) await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Unable to create SUPER_ADMIN.");
  process.exitCode = 1;
});

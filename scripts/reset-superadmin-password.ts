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
        if (byte === 3) return finish(new Error("Cancelled"));
        if (byte === 13 || byte === 10) return finish();
        if (byte === 8 || byte === 127) value = value.slice(0, -1);
        else if (byte >= 32) value += String.fromCharCode(byte);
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
    const email = (await question(rl, "Super Admin email: ")).trim().toLowerCase();
    const password = await promptPassword(rl, "New password: ");
    const confirmation = await promptPassword(rl, "Confirm new password: ");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Enter a valid email address.");
    }
    if (password.length < 8) throw new Error("Password must be at least 8 characters.");
    if (password !== confirmation) throw new Error("Passwords do not match.");

    prisma = new PrismaClient({
      adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
    });
    const account = await prisma.user.findUnique({
      where: { email },
      select: { id: true, platformRole: true },
    });
    if (!account || account.platformRole !== "SUPER_ADMIN") {
      throw new Error("No SUPER_ADMIN account was found for that email.");
    }

    const passwordHash = await hashPassword(password);
    await prisma.user.update({
      where: { id: account.id },
      data: { passwordHash, passwordVersion: { increment: 1 } },
    });
    console.log("SUPER_ADMIN password reset successfully.");
  } finally {
    rl.close();
    if (input.isTTY) input.setRawMode(false);
    if (prisma) await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Unable to reset SUPER_ADMIN password.");
  process.exitCode = 1;
});

import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dbPath = path.join(rootDir, "prisma", "dev.db")
const clientEntry = path.join(rootDir, "node_modules", ".prisma", "client", "index.js")

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: rootDir,
    stdio: "inherit",
    shell: process.platform === "win32",
  })
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

async function getCounts() {
  const { PrismaClient } = await import("@prisma/client")
  const prisma = new PrismaClient()
  try {
    const [users, listings] = await Promise.all([
      prisma.user.count(),
      prisma.accommodationListing.count(),
    ])
    return { users, listings }
  } finally {
    await prisma.$disconnect()
  }
}

async function main() {
  const dbMissingOrEmpty = !fs.existsSync(dbPath) || fs.statSync(dbPath).size === 0
  const clientMissing = !fs.existsSync(clientEntry)

  if (dbMissingOrEmpty || clientMissing) {
    console.log("[db] Initializing SQLite database and Prisma client...")
    run("npx", ["prisma", "db", "push"])
  }

  let counts
  try {
    counts = await getCounts()
  } catch {
    // Push schema if dev.db exists without the expected tables yet
    console.log("[db] Database schema missing or out of sync, pushing Prisma schema...")
    run("npx", ["prisma", "db", "push"])
    counts = await getCounts()
  }

  if (counts.users === 0 && counts.listings === 0) {
    console.log("[db] Database is empty — seeding sample data...")
    run("npm", ["run", "db:seed"])
  } else {
    console.log(`[db] Database already seeded (${counts.users} users, ${counts.listings} listings) — skipping seed.`)
  }
}

main().catch((err) => {
  console.error("[db] Failed to prepare database:", err)
  process.exit(1)
})

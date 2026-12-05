const { Client } = require("pg");

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });

  console.time("connect");
  await client.connect();
  console.timeEnd("connect");

  for (let i = 1; i <= 3; i++) {
    console.time(`query ${i}`);
    await client.query("select 1");
    console.timeEnd(`query ${i}`);
  }

  await client.end();
}

main().catch((error) => console.error(error.message));
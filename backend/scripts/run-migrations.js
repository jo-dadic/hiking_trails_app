const path = require("path");
const { spawnSync } = require("child_process");
const dotenv = require("dotenv");

dotenv.config({
  path: path.resolve(__dirname, "..", ".env"),
  quiet: true,
});

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;

if (!DB_HOST || !DB_PORT || !DB_USER || !DB_NAME) {
  console.error(
    "Missing database environment variables. Expected DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, and DB_NAME in backend/.env."
  );
  process.exit(1);
}

const encodedUser = encodeURIComponent(DB_USER);
const encodedPassword = encodeURIComponent(DB_PASSWORD ?? "");
const encodedHost = DB_HOST;
const encodedDatabase = encodeURIComponent(DB_NAME);
const authSegment =
  DB_PASSWORD !== undefined ? `${encodedUser}:${encodedPassword}` : encodedUser;

const databaseUrl = `postgres://${authSegment}@${encodedHost}:${DB_PORT}/${encodedDatabase}`;

const result = spawnSync(
  process.execPath,
  [
    path.resolve(
      __dirname,
      "..",
      "node_modules",
      "node-pg-migrate",
      "bin",
      "node-pg-migrate.js"
    ),
    ...process.argv.slice(2),
  ],
  {
    stdio: "inherit",
    cwd: path.resolve(__dirname, ".."),
    env: {
      ...process.env,
      DATABASE_URL: databaseUrl,
    },
  }
);

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 0);

/**
 * Counters for `./check.sh usage` and `teyla products`: key=value lines from the product's own store.
 * A local database (RUMBO_DB, default ./data/rumbo.db) wins; with none, the live store on the droplet is
 * read over ssh, read-only (scripts/usage-source.ts). With neither: usage_probe=unreachable and a reason,
 * never zeros.
 */
import { createStore, dbPath, openDb, type Db } from "../src/server/store";
import { loadEnv } from "./env";
import { printProbe } from "./usage-source";

loadEnv();
printProbe<Db>({
  localPath: dbPath(),
  live: { host: "deploy@159.89.99.84", container: "srv-rumbo-1", path: "/data/rumbo.db" },
  local: (path) => {
    const db = openDb(path);
    try {
      return createStore(db).usage();
    } finally {
      db.close();
    }
  },
  counters: (db) => createStore(db).usage(),
});

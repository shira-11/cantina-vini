#!/usr/bin/env node
// Daily single-file overwriting backup (never accumulates old files!)
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { createClient } = require('@libsql/client');

const rootDir = path.resolve(__dirname, '..');
const envPath = path.join(rootDir, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
}

const backupDir = path.join(rootDir, 'backups');
const latestFile = path.join(backupDir, 'cantina_backup_latest.json.gz');

(async () => {
  fs.mkdirSync(backupDir, { recursive: true });
  const url = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  const client = createClient(authToken ? { url, authToken } : { url });

  const tablesRes = await client.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name");
  const dump = {
    createdAt: new Date().toISOString(),
    app: 'cantina-vini',
    tables: {},
  };

  let totalRows = 0;
  for (const row of tablesRes.rows) {
    const t = row.name;
    const data = await client.execute(`SELECT * FROM "${t}"`);
    dump.tables[t] = data.rows;
    totalRows += data.rows.length;
  }

  const gz = zlib.gzipSync(Buffer.from(JSON.stringify(dump)));
  const tmpFile = latestFile + '.tmp';
  fs.writeFileSync(tmpFile, gz);
  fs.renameSync(tmpFile, latestFile);
  console.log(`[${dump.createdAt}] Daily backup updated (single file): ${latestFile} (${(gz.length / 1024).toFixed(1)} KB, ${totalRows} rows)`);
})().catch((err) => {
  console.error('Daily backup error:', err);
  process.exit(1);
});

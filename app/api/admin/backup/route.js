import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { createClient } from '@libsql/client';

export const dynamic = 'force-dynamic';

const BACKUP_DIR = path.join(process.cwd(), 'backups');
const LATEST_FILE = path.join(BACKUP_DIR, 'cantina_backup_latest.json.gz');

async function generateSingleOverwriteBackup() {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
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
  // Atomic overwrite of ONE single file (never accumulates!)
  const tmpFile = LATEST_FILE + '.tmp';
  fs.writeFileSync(tmpFile, gz);
  fs.renameSync(tmpFile, LATEST_FILE);

  return {
    createdAt: dump.createdAt,
    sizeBytes: gz.length,
    tableCount: Object.keys(dump.tables).length,
    totalRows,
  };
}

export async function GET(request) {
  try {
    const role = request.headers.get('x-user-role');
    if (role !== 'admin') {
      return NextResponse.json({ error: 'Accesso riservato agli amministratori' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const download = searchParams.get('download') === '1';

    if (!fs.existsSync(LATEST_FILE)) {
      if (!download) {
        return NextResponse.json({ exists: false });
      }
      await generateSingleOverwriteBackup();
    }

    if (download) {
      const buf = fs.readFileSync(LATEST_FILE);
      const dateStr = new Date().toISOString().slice(0, 10);
      return new NextResponse(buf, {
        status: 200,
        headers: {
          'Content-Type': 'application/gzip',
          'Content-Disposition': `attachment; filename="cantina_backup_${dateStr}.json.gz"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    const st = fs.statSync(LATEST_FILE);
    return NextResponse.json({
      exists: true,
      filename: 'cantina_backup_latest.json.gz',
      sizeKB: Math.round((st.size / 1024) * 10) / 10,
      updatedAt: st.mtime.toISOString(),
    });
  } catch (err) {
    console.error('Backup GET error:', err);
    return NextResponse.json({ error: 'Errore lettura backup' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const role = request.headers.get('x-user-role');
    if (role !== 'admin') {
      return NextResponse.json({ error: 'Accesso riservato agli amministratori' }, { status: 403 });
    }
    const info = await generateSingleOverwriteBackup();
    return NextResponse.json({
      success: true,
      filename: 'cantina_backup_latest.json.gz',
      sizeKB: Math.round((info.sizeBytes / 1024) * 10) / 10,
      updatedAt: info.createdAt,
      tableCount: info.tableCount,
      totalRows: info.totalRows,
    });
  } catch (err) {
    console.error('Backup POST error:', err);
    return NextResponse.json({ error: 'Errore creazione backup: ' + err.message }, { status: 500 });
  }
}

// Sınamalar için Cloudflare D1'in küçük bir taklidi (Node'un yerleşik SQLite'ı üzerinde).
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

class Hazir {
  constructor(db, sql, args = []) { this.db = db; this.sql = sql; this.args = args; }
  bind(...args) { return new Hazir(this.db, this.sql, args.map((a) => (a === undefined ? null : a))); }
  _st() { return this.db.prepare(this.sql); }
  async first(col) {
    const r = this._st().get(...this.args);
    if (!r) return null;
    const o = { ...r };
    return col ? o[col] : o;
  }
  async all() { return { results: this._st().all(...this.args).map((r) => ({ ...r })), success: true }; }
  async run() {
    const st = this._st();
    if (/\breturning\b/i.test(this.sql)) { const results = st.all(...this.args); return { results, success: true, meta: {} }; }
    const r = st.run(...this.args);
    return { success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } };
  }
}

export function d1(dosya = ':memory:', goc) {
  const db = new DatabaseSync(dosya);
  if (goc) for (const f of fs.readdirSync(goc).filter((x) => x.endsWith('.sql')).sort()) db.exec(fs.readFileSync(path.join(goc, f), 'utf8'));
  return {
    _db: db,
    prepare: (sql) => new Hazir(db, sql),
    async batch(list) {
      db.exec('BEGIN');
      try { const out = []; for (const h of list) out.push(await h.run()); db.exec('COMMIT'); return out; } catch (e) { db.exec('ROLLBACK'); throw e; }
    },
    async exec(sql) { db.exec(sql); return { count: 1 }; },
  };
}

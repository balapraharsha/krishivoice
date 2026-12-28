const initialized = new WeakMap()
export function initialize(db) {
  if (!initialized.has(db))
    initialized.set(
      db,
      start(db).catch((e) => {
        initialized.delete(db)
        throw e
      }),
    )
  return initialized.get(db)
}
async function start(db) {
  await db.batch(
    [
      'CREATE TABLE IF NOT EXISTS kv_checkpoint (sid TEXT PRIMARY KEY, revision INTEGER NOT NULL, sealed TEXT NOT NULL, expiry INTEGER NOT NULL)',
      'CREATE TABLE IF NOT EXISTS kv_identity (sid TEXT PRIMARY KEY,digest TEXT,expiry INTEGER)',
      'CREATE TABLE IF NOT EXISTS kv_grant (sid TEXT PRIMARY KEY,digest TEXT UNIQUE,id TEXT,expiry INTEGER,calls INTEGER)',
      'CREATE TABLE IF NOT EXISTS kv_transcript (sid TEXT,id TEXT,fingerprint TEXT,body TEXT,expiry INTEGER,PRIMARY KEY(sid,id))',
      'CREATE TABLE IF NOT EXISTS kv_lock (sid TEXT,id TEXT,owner TEXT,expiry INTEGER,PRIMARY KEY(sid,id))',
      'CREATE TABLE IF NOT EXISTS kv_session (sid TEXT PRIMARY KEY,role TEXT,expiry INTEGER)',
      'CREATE TABLE IF NOT EXISTS kv_case (sid TEXT,id TEXT,rev INTEGER,body TEXT,audio TEXT,PRIMARY KEY(sid,id))',
      'CREATE TABLE IF NOT EXISTS kv_cost (key TEXT PRIMARY KEY,n INTEGER)',
      'CREATE TABLE IF NOT EXISTS kv_voice (sid TEXT,id TEXT,msg TEXT,sound TEXT,PRIMARY KEY(sid,id,msg))',
    ].map((sql) => db.prepare(sql)),
  )
}

export async function expireAudio(db, now) {
  const due = 'SELECT sid,id FROM kv_audio_expiry WHERE expires<=? ORDER BY expires LIMIT 100'
  await db.batch([
    db.prepare('UPDATE kv_case SET audio=NULL WHERE (sid,id) IN (' + due + ')').bind(now),
    db.prepare('DELETE FROM kv_voice WHERE (sid,id) IN (' + due + ')').bind(now),
    db.prepare('DELETE FROM kv_audio_expiry WHERE (sid,id) IN (' + due + ')').bind(now),
    db.prepare('DELETE FROM kv_transcript WHERE expiry<=?').bind(now),
    db.prepare('DELETE FROM kv_checkpoint WHERE expiry<=?').bind(now),
    db.prepare('DELETE FROM kv_identity WHERE expiry<=?').bind(now),
  ])
}

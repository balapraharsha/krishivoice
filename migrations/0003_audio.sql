CREATE TABLE IF NOT EXISTS kv_audio_expiry (
 sid TEXT, id TEXT, expires INTEGER NOT NULL, PRIMARY KEY(sid,id)
);
CREATE INDEX IF NOT EXISTS kv_audio_due ON kv_audio_expiry(expires);
CREATE TRIGGER IF NOT EXISTS kv_source_expiry AFTER INSERT ON kv_case
WHEN NEW.audio IS NOT NULL
BEGIN
 INSERT OR IGNORE INTO kv_audio_expiry VALUES(NEW.sid, NEW.id, unixepoch()+86400);
END;
CREATE TRIGGER IF NOT EXISTS kv_speech_expiry AFTER INSERT ON kv_voice
BEGIN
 INSERT OR IGNORE INTO kv_audio_expiry VALUES(NEW.sid, NEW.id, unixepoch()+86400);
END;
CREATE TRIGGER IF NOT EXISTS kv_forget_expiry AFTER DELETE ON kv_case
BEGIN
 DELETE FROM kv_audio_expiry WHERE sid=OLD.sid AND id=OLD.id;
END;
INSERT OR IGNORE INTO kv_audio_expiry
SELECT c.sid,c.id,s.expiry FROM kv_case c JOIN kv_session s ON c.sid=s.sid;

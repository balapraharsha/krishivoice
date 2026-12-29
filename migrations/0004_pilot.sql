-- Dormant unless KV_STAFF selects d1-v1. Only a trusted D1 operator can write this roster.
CREATE TABLE IF NOT EXISTS kv_pilot (
 org TEXT NOT NULL, actor TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('worker','supervisor','expert','farmer')),
 digest TEXT NOT NULL UNIQUE, active INTEGER NOT NULL DEFAULT 1, operator TEXT NOT NULL,
 PRIMARY KEY(org,actor)
);
CREATE TABLE IF NOT EXISTS kv_recipient (
 org TEXT NOT NULL, actor TEXT NOT NULL, id TEXT NOT NULL, enabled INTEGER NOT NULL CHECK(enabled IN (0,1)),
 operator TEXT NOT NULL, PRIMARY KEY(org,actor,id), FOREIGN KEY(org,actor) REFERENCES kv_pilot(org,actor)
);
CREATE TABLE IF NOT EXISTS kv_pilot_log (
 seq INTEGER PRIMARY KEY, at INTEGER NOT NULL DEFAULT (unixepoch()), operator TEXT NOT NULL,
 org TEXT NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL, role TEXT NOT NULL, case_id TEXT
);
CREATE TRIGGER IF NOT EXISTS kv_pilot_created AFTER INSERT ON kv_pilot BEGIN
 INSERT INTO kv_pilot_log(operator,org,actor,action,role) VALUES(NEW.operator,NEW.org,NEW.actor,'provision',NEW.role);
END;
CREATE TRIGGER IF NOT EXISTS kv_pilot_changed AFTER UPDATE ON kv_pilot BEGIN
 DELETE FROM kv_identity WHERE digest=OLD.digest;
 INSERT INTO kv_pilot_log(operator,org,actor,action,role) VALUES(NEW.operator,NEW.org,NEW.actor,CASE WHEN NEW.active=0 THEN 'disable' ELSE 'rotate' END,NEW.role);
END;
CREATE TRIGGER IF NOT EXISTS kv_recipient_guard BEFORE INSERT ON kv_recipient BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM kv_pilot WHERE org=NEW.org AND actor=NEW.actor AND role='farmer' AND active=1)
 OR NOT EXISTS(SELECT 1 FROM kv_case WHERE sid='org:'||NEW.org AND id=NEW.id)
 THEN RAISE(ABORT,'Unknown farmer or case') END;
END;
CREATE TRIGGER IF NOT EXISTS kv_recipient_added AFTER INSERT ON kv_recipient BEGIN
 INSERT INTO kv_pilot_log(operator,org,actor,action,role,case_id) VALUES(NEW.operator,NEW.org,NEW.actor,'grant','farmer',NEW.id);
END;
CREATE TRIGGER IF NOT EXISTS kv_recipient_changed AFTER UPDATE ON kv_recipient BEGIN
 INSERT INTO kv_pilot_log(operator,org,actor,action,role,case_id) VALUES(NEW.operator,NEW.org,NEW.actor,CASE WHEN NEW.enabled=1 THEN 'grant' ELSE 'revoke' END,'farmer',NEW.id);
END;

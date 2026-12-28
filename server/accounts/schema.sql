CREATE TABLE players (name TEXT PRIMARY KEY, id TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, digest TEXT NOT NULL, vault TEXT NOT NULL, saved TEXT);
--> statement-breakpoint
CREATE TABLE sessions (digest TEXT PRIMARY KEY, name TEXT NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE attempts (id TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);

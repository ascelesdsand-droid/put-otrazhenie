//storageLayer
//инициализация локальной БД (создание таблиц при первом запуске приложения)

import * as SQLite from "expo-sqlite";

export const db = SQLite.openDatabaseSync("put-otrazhenie.db");
/*PRAGMA journal_mode = WAL; - режим журналирования
WAL делает базу данных быстрее и надежнее. Если приложение вылетит во время записи
 база не повредится (данные восстановятся из журнала).
*/
export function initDatabase() {
  db.execSync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      backup_email TEXT UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT,
      sync_status TEXT NOT NULL DEFAULT 'pending',
      server_version INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS trips (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL CHECK (end_date >= start_date),
      cover_photo_id TEXT,
      status TEXT NOT NULL CHECK (status IN ('planned', 'active', 'completed')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT,
      sync_status TEXT NOT NULL DEFAULT 'pending',
      server_version INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      trip_id TEXT,
      file_path TEXT NOT NULL,
      server_url TEXT,
      latitude REAL CHECK (latitude >= -90 AND latitude <= 90),
      longitude REAL CHECK (longitude >= -180 AND longitude <= 180),
      location_name TEXT,
      caption TEXT,
      taken_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT,
      sync_status TEXT NOT NULL DEFAULT 'pending',
      server_version INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
      FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      trip_id TEXT NOT NULL,
      text TEXT NOT NULL,
      latitude REAL CHECK (latitude >= -90 AND latitude <= 90),
      longitude REAL CHECK (longitude >= -180 AND longitude <= 180),
      location_name TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT,
      sync_status TEXT NOT NULL DEFAULT 'pending',
      server_version INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
      FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS note_photo (
      note_id TEXT NOT NULL,
      photo_id TEXT NOT NULL,
      PRIMARY KEY (note_id, photo_id),
      FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE,
      FOREIGN KEY (photo_id) REFERENCES photos(id) ON DELETE CASCADE
    );
    --тестовый пользователь MOCK
    INSERT OR IGNORE INTO users (id, email, password_hash, created_at, updated_at)
    VALUES ('test-user-id', 'test@test.ru', 'dummy_hash', datetime('now'), datetime('now'));
  `);
  console.log("База данных инициализирована");
}

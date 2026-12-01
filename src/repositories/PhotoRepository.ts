/**
 фото
 * Сохраняет пути к файлам и метаданные в SQLite.
 */
import * as Crypto from "expo-crypto";
import { db } from "../db/database";
import { FeedItem } from "../types";

export const PhotoRepository = {
  // Сохранить информацию о фото
  create: (photo: {
    tripId: string | null;
    filePath: string;
    caption?: string;
    location?: string;
  }) => {
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();

    // TODO: Заменить на реальный user_id, когда будет авторизация
    const userId = "test-user-id";

    db.runSync(
      `INSERT INTO photos (id, user_id, trip_id, file_path, caption, location_name, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        userId,
        photo.tripId ?? null,
        photo.filePath,
        photo.caption || null,
        photo.location || null,
        now,
        now,
      ],
    );
    return id;
  },

  // Получить все фото для конкретной поездки
  getByTripId: (tripId: string): FeedItem[] => {
    const rows = db.getAllSync<any>(
      `SELECT id, file_path, caption, location_name, created_at 
       FROM photos 
       WHERE trip_id = ? AND deleted_at IS NULL 
       ORDER BY created_at DESC`,
      [tripId],
    );
    return rows.map((row) => ({
      id: row.id,
      type: "photo",
      uri: row.file_path, // <-- Добавили путь к файлу
      caption: row.caption || undefined,
      location: row.location_name || undefined,
      date: row.created_at.split("T")[0],
    }));
  },

  getAll: (
    sort: "dateDesc" | "dateAsc" | "location" = "dateDesc",
    filter: "all" | "noTrip" = "all",
  ): FeedItem[] => {
    let orderBy = "created_at DESC";
    if (sort === "dateAsc") orderBy = "created_at ASC";
    if (sort === "location") orderBy = "location_name ASC";

    let whereClause = "deleted_at IS NULL";
    if (filter === "noTrip") whereClause += " AND trip_id IS NULL";

    const rows = db.getAllSync<any>(
      `SELECT id, file_path, caption, location_name, created_at 
       FROM photos 
       WHERE ${whereClause} 
       ORDER BY ${orderBy}`,
    );

    return rows.map((row) => ({
      id: row.id,
      type: "photo",
      uri: row.file_path,
      caption: row.caption || undefined,
      location: row.location_name || undefined,
      date: row.created_at.split("T")[0],
    }));
  },
  getById: (id: string) => {
    const row = db.getFirstSync<any>(
      `SELECT id, file_path as uri, trip_id, created_at 
     FROM photos 
     WHERE id = ? AND deleted_at IS NULL`,
      [id],
    );

    if (!row) return null;

    return {
      id: row.id,
      uri: row.uri,
      tripId: row.trip_id,
      // ... остальные поля
    };
  },
  //delete photo by id (soft delete)
  softDelete: (id: string) => {
    const now = new Date().toISOString();
    db.runSync(`UPDATE photos SET deleted_at = ? WHERE id = ?`, [now, id]);
  },
  // Привязать фото к поездке
  assignToTrip: (photoId: string, tripId: string) => {
    const now = new Date().toISOString();
    db.runSync(`UPDATE photos SET trip_id = ?, updated_at = ? WHERE id = ?`, [
      tripId,
      now,
      photoId,
    ]);
  },
};

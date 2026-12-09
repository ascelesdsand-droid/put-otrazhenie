/**
 фото
 * Сохраняет пути к файлам и метаданные в SQLite.
 */
import { LocationService } from "@/services/LocationService";
import * as Crypto from "expo-crypto";
import { db } from "../db/database";
import { AuthService } from "../services/AuthService";
import { FeedItem } from "../types";

export const PhotoRepository = {
  // Сохранить информацию о фото
  create: (photo: {
    tripId: string | null;
    filePath: string;
    caption?: string;
    location?: string;
    latitude?: number;
    longitude?: number;
    takenAt?: string;
  }) => {
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();
    const userId = AuthService.getCurrentUserId() || "test-user-id";

    console.log("Сохраняю фото с tripId:", photo.tripId); // для отладки

    db.runSync(
      `INSERT INTO photos 
      (id, user_id, trip_id, file_path, caption, location_name, latitude, longitude, taken_at, created_at, updated_at) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        userId,
        photo.tripId ?? null,
        photo.filePath,
        photo.caption || null,
        photo.location || null,
        photo.latitude ?? null,
        photo.longitude ?? null,
        photo.takenAt || null,
        now,
        now,
      ],
    );

    return id;
  },

  // Получить все фото для конкретной поездки
  getByTripId: (tripId: string): FeedItem[] => {
    const rows = db.getAllSync<any>(
      `SELECT id, file_path, caption, location_name, latitude, longitude, created_at 
       FROM photos 
       WHERE trip_id = ? AND deleted_at IS NULL 
       ORDER BY created_at DESC`,
      [tripId],
    );
    return rows.map((row) => ({
      id: row.id,
      type: "photo",
      uri: row.file_path, //  путь к файлу
      caption: row.caption || undefined,
      location: row.location_name || undefined,
      latitude: row.latitude || undefined,
      longitude: row.longitude || undefined,
      date: row.created_at.split("T")[0],
    }));
  },

  getAll: (
    sort: "dateDesc" | "dateAsc" | "location" = "dateDesc",
    filter: "all" | "noTrip" = "all",
  ): FeedItem[] => {
    // ID текущ
    const userId = AuthService.getCurrentUserId();
    if (!userId) return []; // Если не вошел — пустой список

    let orderBy = "created_at DESC";
    if (sort === "dateAsc") orderBy = "created_at ASC";
    if (sort === "location") orderBy = "location_name ASC";

    let whereClause = "deleted_at IS NULL AND user_id = ?"; // <-- ДОБАВИЛИ user_id = ?
    if (filter === "noTrip") whereClause += " AND trip_id IS NULL";

    const rows = db.getAllSync<any>(
      `SELECT id, file_path, caption, location_name, created_at 
       FROM photos 
       WHERE ${whereClause} 
       ORDER BY ${orderBy}`,
      [userId], // userId как параметр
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

  // Мягкое удаление фото (в корзину)
  softDelete: (id: string) => {
    const now = new Date().toISOString();
    db.runSync(`UPDATE photos SET deleted_at = ? WHERE id = ?`, [now, id]);
  },

  getDeleted: () => {
    const userId = AuthService.getCurrentUserId();
    const rows = db.getAllSync<any>(
      `SELECT id, file_path, caption, location_name, deleted_at 
       FROM photos 
       WHERE user_id = ? AND deleted_at IS NOT NULL 
       ORDER BY deleted_at DESC`,
      [userId],
    );
    return rows.map((row) => ({
      id: row.id,
      type: "photo",
      uri: row.file_path,
      caption: row.caption || undefined,
      location: row.location_name || undefined,
      deletedAt: row.deleted_at,
    }));
  },

  restore: (id: string, newTripId?: string | null) => {
    if (newTripId !== undefined) {
      db.runSync(
        `UPDATE photos SET deleted_at = NULL, trip_id = ? WHERE id = ?`,
        [newTripId, id],
      );
    } else {
      db.runSync(`UPDATE photos SET deleted_at = NULL WHERE id = ?`, [id]);
    }
  },

  hardDelete: (id: string) => {
    db.runSync(`DELETE FROM photos WHERE id = ?`, [id]);
  },

  assignToTrip: (photoId: string, tripId: string) => {
    const now = new Date().toISOString();
    db.runSync(`UPDATE photos SET trip_id = ?, updated_at = ? WHERE id = ?`, [
      tripId,
      now,
      photoId,
    ]);
  },

  // Заполнить названия мест для старых фото, у которых есть координаты, но нет location_name
  backfillLocationNames: async () => {
    const rows = db.getAllSync<any>(
      `SELECT id, latitude, longitude, location_name 
     FROM photos 
     WHERE deleted_at IS NULL 
       AND latitude IS NOT NULL 
       AND longitude IS NOT NULL
       AND (location_name IS NULL OR location_name = '' OR location_name = 'Неизвестное место')`,
    );

    console.log(`Найдено фото для обновления локации: ${rows.length}`);

    for (const row of rows) {
      try {
        const name = await LocationService.getAddressFromCoords(
          row.latitude,
          row.longitude,
        );

        db.runSync(
          `UPDATE photos SET location_name = ?, updated_at = ? WHERE id = ?`,
          [name, new Date().toISOString(), row.id],
        );

        console.log(`Обновлено фото ${row.id} → ${name}`);
      } catch (e) {
        console.log(`Ошибка при обновлении фото ${row.id}:`, e);
      }
    }

    console.log("Backfill локаций завершён");
  },
};

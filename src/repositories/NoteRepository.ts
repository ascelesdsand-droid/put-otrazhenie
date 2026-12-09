/** для заметок.
 * прямые SQL-запросы к  notes
 */
import * as Crypto from "expo-crypto";
import { db } from "../db/database";
import { AuthService } from "../services/AuthService";
import { FeedItem } from "../types";

export const NoteRepository = {
  // создать заметку
  create: (note: { tripId: string; text: string; location?: string }) => {
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();

    const userId = AuthService.getCurrentUserId() || "test-user-id";

    db.runSync(
      `INSERT INTO notes (id, user_id, trip_id, text, location_name, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, userId, note.tripId, note.text, note.location || null, now, now],
    );

    return id;
  },

  //  все заметки для конкретной поездки
  getByTripId: (tripId: string): FeedItem[] => {
    const rows = db.getAllSync<any>(
      `SELECT id, text, location_name, created_at 
       FROM notes 
       WHERE trip_id = ? AND deleted_at IS NULL 
       ORDER BY created_at DESC`,
      [tripId],
    );

    // Преобразуем данные из БД в формат ленты (FeedItem)
    return rows.map((row) => ({
      id: row.id,
      type: "note",
      text: row.text,
      date: row.created_at.split("T")[0], // Берем только дату (YYYY-MM-DD)
      location: row.location_name || undefined,
    }));
  },
  // Обновить
  update: (id: string, text: string, location?: string) => {
    const now = new Date().toISOString();
    db.runSync(
      `UPDATE notes SET text = ?, location_name = ?, updated_at = ? WHERE id = ?`,
      [text, location || null, now, id],
    );
  },

  // Мягкое удаление заметки (в корзину)
  softDelete: (id: string) => {
    const now = new Date().toISOString();
    db.runSync(`UPDATE notes SET deleted_at = ? WHERE id = ?`, [now, id]);
  },

  //  Мягкое удаление заметки
  getDeleted: () => {
    const userId = AuthService.getCurrentUserId();
    const rows = db.getAllSync<any>(
      `SELECT id, text, location_name, deleted_at 
       FROM notes 
       WHERE user_id = ? AND deleted_at IS NOT NULL 
       ORDER BY deleted_at DESC`,
      [userId],
    );
    return rows.map((row) => ({
      id: row.id,
      type: "note",
      text: row.text,
      location: row.location_name || undefined,
      deletedAt: row.deleted_at,
    }));
  },
  restore: (id: string, newTripId?: string) => {
    if (newTripId) {
      db.runSync(
        `UPDATE notes SET deleted_at = NULL, trip_id = ? WHERE id = ?`,
        [newTripId, id],
      );
    } else {
      db.runSync(`UPDATE notes SET deleted_at = NULL WHERE id = ?`, [id]);
    }
  },

  hardDelete: (id: string) => {
    db.runSync(`DELETE FROM notes WHERE id = ?`, [id]);
  },
  // Получить одну заметку по ID
  getById: (id: string) => {
    return db.getFirstSync<any>(
      `SELECT id, text, location_name, created_at 
       FROM notes 
       WHERE id = ? AND deleted_at IS NULL`,
      [id],
    );
  },
};

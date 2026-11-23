/** для заметок.
 * прямые SQL-запросы к  notes
 */
import * as Crypto from "expo-crypto";
import { db } from "../db/database";
import { FeedItem } from "../types";

export const NoteRepository = {
  // создать заметку
  create: (note: { tripId: string; text: string; location?: string }) => {
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();
    
    // TODO: Заменить на реальный user_id, когда будет авторизация
    const userId = "test-user-id";

    db.runSync(
      `INSERT INTO notes (id, user_id, trip_id, text, location_name, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, userId, note.tripId, note.text, note.location || null, now, now]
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
      [tripId]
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
  update: (id: string, text: string) => {
    const now = new Date().toISOString();
    db.runSync(
      `UPDATE notes SET text = ?, updated_at = ? WHERE id = ?`,
      [text, now, id]
    );
  },

  //  Мягкое удаление заметки 
  softDelete: (id: string) => {
    const now = new Date().toISOString();
    db.runSync(
      `UPDATE notes SET deleted_at = ? WHERE id = ?`,
      [now, id]
    );
  },
};
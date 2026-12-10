/**
 * Слой доступа к данным (Data Access Layer) для поездок.
 */
import * as Crypto from "expo-crypto";
import { db } from "../db/database";
import { AuthService } from "../services/AuthService";
import { Trip } from "../types";

export const TripRepository = {
  // 1. Создать новую поездку
  create: (
    trip: Pick<
      Trip,
      "title" | "startDate" | "endDate" | "description" | "coverUri"
    >,
  ) => {
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();
    const userId = AuthService.getCurrentUserId() || "test-user-id";

    const today = new Date().toISOString().split("T")[0];
    let status: "planned" | "active" | "completed" = "planned";
    if (trip.startDate <= today && trip.endDate >= today) status = "active";
    if (trip.endDate < today) status = "completed";

    db.runSync(
      `INSERT INTO trips (id, user_id, title, description, start_date, end_date, status, cover_photo_id, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        userId,
        trip.title,
        trip.description || null,
        trip.startDate,
        trip.endDate,
        status,
        trip.coverUri || null,
        now,
        now,
      ],
    );
    return { ...trip, id, status };
  },

  // 2. Получить все активные (не удаленные) поездки
  getAll: (): Trip[] => {
    const userId = AuthService.getCurrentUserId();
    const rows = db.getAllSync<any>(
      `SELECT id, title, start_date, end_date, status, description, cover_photo_id 
       FROM trips 
       WHERE user_id = ? AND deleted_at IS NULL 
       ORDER BY created_at DESC`,
      [userId],
    );

    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      startDate: row.start_date,
      endDate: row.end_date,
      status: row.status,
      description: row.description || undefined,
      coverUri: row.cover_photo_id || undefined,
    }));
  },

  // 3. Получить удаленные поездки (для корзины)
  getDeleted: () => {
    const userId = AuthService.getCurrentUserId();
    const rows = db.getAllSync<any>(
      `SELECT id, title, start_date, end_date, status, deleted_at 
       FROM trips 
       WHERE user_id = ? AND deleted_at IS NOT NULL 
       ORDER BY deleted_at DESC`,
      [userId],
    );
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      startDate: row.start_date,
      endDate: row.end_date,
      status: row.status,
      deletedAt: row.deleted_at,
    }));
  },

  // 4. Мягкое удаление (в корзину) — удаляем поездку и все её содержимое
  softDelete: (id: string) => {
    const now = new Date().toISOString();
    db.runSync(`UPDATE trips SET deleted_at = ? WHERE id = ?`, [now, id]);
    db.runSync(`UPDATE notes SET deleted_at = ? WHERE trip_id = ?`, [now, id]);
    db.runSync(`UPDATE photos SET deleted_at = ? WHERE trip_id = ?`, [now, id]);
  },

  // 5. Восстановить поездку (и всё, что было с ней удалено)
  restore: (id: string) => {
    db.runSync(`UPDATE trips SET deleted_at = NULL WHERE id = ?`, [id]);
    db.runSync(`UPDATE notes SET deleted_at = NULL WHERE trip_id = ?`, [id]);
    db.runSync(`UPDATE photos SET deleted_at = NULL WHERE trip_id = ?`, [id]);
  },

  // 6. Удалить поездку навсегда
  hardDelete: (id: string) => {
    db.runSync(`DELETE FROM notes WHERE trip_id = ?`, [id]);
    db.runSync(`DELETE FROM photos WHERE trip_id = ?`, [id]);
    db.runSync(`DELETE FROM trips WHERE id = ?`, [id]);
  },

  // 7. Обновить поездку
  update: (id: string, data: Partial<Trip>) => {
    const now = new Date().toISOString();
    db.runSync(
      `UPDATE trips SET title = ?, description = ?, start_date = ?, end_date = ?, cover_photo_id = ?, updated_at = ? WHERE id = ?`,
      [
        data.title ?? null,
        data.description ?? null,
        data.startDate ?? null,
        data.endDate ?? null,
        data.coverUri ?? null,
        now,
        id,
      ],
    );
  },

  // 8. Получить поездку по ID
  getById: (id: string): Trip | null => {
    const row = db.getFirstSync<any>(
      `SELECT id, title, start_date, end_date, status, description, cover_photo_id
       FROM trips 
       WHERE id = ? AND deleted_at IS NULL`,
      [id],
    );
    if (!row) return null;
    return {
      id: row.id,
      title: row.title,
      startDate: row.start_date,
      endDate: row.end_date,
      status: row.status,
      description: row.description || undefined,
      coverUri: row.cover_photo_id || undefined,
    };
  },
  // Проверить, пересекаются ли даты с существующими поездками
  checkDateOverlap: (
    startDate: string,
    endDate: string,
    excludeId?: string,
  ): boolean => {
    const userId = AuthService.getCurrentUserId();

    let query = `
      SELECT id FROM trips 
      WHERE user_id = ? 
        AND deleted_at IS NULL 
        AND start_date <= ? 
        AND end_date >= ?
    `;
    const params: any[] = [userId, endDate, startDate];

    // Если редактируем — исключаем текущую поездку из проверки
    if (excludeId) {
      query += ` AND id != ?`;
      params.push(excludeId);
    }

    const result = db.getFirstSync<any>(query, params);
    return !!result; // true, если есть пересечение
  },
};

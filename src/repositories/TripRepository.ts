/**
 * Слой доступа к данным (Data Access Layer) для поездок.
 * Выполняет прямые SQL-запросы к таблице trips.
 * Пока жестко задан user_id и статус planned,
 *   TODO потому что  еще нет авторизации. Исправить позже
 */
import * as Crypto from "expo-crypto";
import { db } from "../db/database";
import { Trip } from "../types";

export const TripRepository = {
  // 1. Создать новую поездку/ pick - возьми из типа tripтолько указанные поля,осталбно не нужно(остальные вычисляются автоматичсеки TripRepository.create )
  create: (
    trip: Pick<
      Trip,
      "title" | "startDate" | "endDate" | "description" | "coverUri"
    >,
  ) => {
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();

    // TODO: Заменить на реальные данные из AuthService, когда подключим авторизацию.
    //пока заглушка
    const userId = "test-user-id";
    // TODO: Вычислять статус автоматически на основе текущей даты и start_date/end_date.
    // Пока жестко 'planned'.
    const status = "planned";

    db.runSync(
      `INSERT INTO trips (id, user_id, title, description, start_date, end_date, status, created_at, updated_at) 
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
    console.log("Поездка создана в БД с ID:", id);
    return { ...trip, id, status };
  },

  // 2. Получить все активные (не удаленные) поездки
  getAll: (): Trip[] => {
    const rows = db.getAllSync<any>(
      `SELECT id, title, start_date, end_date, status, description, cover_photo_id
       FROM trips 
       WHERE deleted_at IS NULL 
       ORDER BY created_at DESC`,
    );

    // преобразование данных бд в формат trip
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

  //  Мягкое удаление (отправка в корзину)
  softDelete: (id: string) => {
    const now = new Date().toISOString();
    db.runSync(`UPDATE trips SET deleted_at = ? WHERE id = ?`, [now, id]);
  },

  // Обновить поездку
  update: (id: string, data: Partial<Trip>) => {
    const now = new Date().toISOString();
    // В реальном проекте здесь нужно динамически собирать SQL-запрос,
    // но для MVP обновим основные поля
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
};

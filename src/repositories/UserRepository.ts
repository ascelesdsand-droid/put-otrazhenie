/**
 * Слой доступа к данным (Data Access Layer) для пользователя.
 */
import { AuthService } from "@/services/AuthService";
import { db } from "../db/database";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  backupEmail: string;
};

export const UserRepository = {
  getProfile: (): UserProfile | null => {
    const currentUserId = AuthService.getCurrentUserId();
    if (!currentUserId) return null;

    const row = db.getFirstSync<any>(
      `SELECT id, name, email, backup_email FROM users WHERE id = ?`,
      [currentUserId],
    );

    if (!row) return null;

    return {
      id: row.id,
      name: row.name || "",
      email: row.email,
      backupEmail: row.backup_email || "",
    };
  },

  updateProfile: (name: string, backupEmail: string, email: string) => {
    const currentUserId = AuthService.getCurrentUserId();
    if (!currentUserId) return;
    db.runSync(
      `UPDATE users SET name = ?, backup_email = ?, email = ? WHERE id = ?`,
      [name, backupEmail, email, currentUserId],
    );
  },

  // Найти пользователя по почте (для входа)
  findByEmail: (email: string) => {
    return db.getFirstSync<any>(`SELECT * FROM users WHERE email = ?`, [email]);
  },

  // Создать нового пользователя (для регистрации)
  create: (user: { email: string; passwordHash: string; name: string }) => {
    const id = "user-" + Date.now();
    const now = new Date().toISOString();

    db.runSync(
      `INSERT INTO users (id, email, password_hash, name, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, user.email, user.passwordHash, user.name, now, now],
    );

    return { id, ...user };
  },

  updatePassword: (userId: string, newPassword: string) => {
    const now = new Date().toISOString();
    db.runSync(
      `UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?`,
      [newPassword, now, userId],
    );
  },
};

/**
 * Слой доступа к данным (Data Access Layer) для пользователя.
 */
import { db } from "../db/database";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  backupEmail: string;
};

export const UserRepository = {
  getProfile: (): UserProfile | null => {
    const row = db.getFirstSync<any>(
      `SELECT id, name, email, backup_email FROM users WHERE id = 'test-user-id'`
    );
    if (!row) return null;
    return {
      id: row.id,
      name: row.name || "",
      email: row.email,
      backupEmail: row.backup_email || "",
    };
  },

  updateProfile: (name: string, backupEmail: string) => {
    db.runSync(
      `UPDATE users SET name = ?, backup_email = ? WHERE id = 'test-user-id'`,
      [name, backupEmail]
    );
  },
};
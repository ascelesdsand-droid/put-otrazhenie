/**
 * AuthService.ts
 * Бизнес-логика авторизации (пока локально).
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserRepository } from "../repositories/UserRepository";

// Глобальная переменная для хранения ID текущего пользователя (в памяти)
let currentUserId: string | null = null;

export const AuthService = {
  // Получить ID текущего пользователя
  getCurrentUserId: () => currentUserId,

  // Регистрация
  register: (email: string, passwordPlain: string, name: string) => {
    // 1. Проверяем, есть ли уже такой пользователь
    const existing = UserRepository.findByEmail(email);
    if (existing) {
      throw new Error("Пользователь с такой почтой уже существует");
    }

    // 2. Хешируем пароль (пока сохраняем как есть, TODO: bcrypt)
    const passwordHash = passwordPlain;

    // 3. Создаем в БД
    const newUser = UserRepository.create({ email, passwordHash, name });

    // 4. Запоминаем ID текущего пользователя
    currentUserId = newUser.id;

    return newUser;
  },

  // Вход
  login: (email: string, passwordPlain: string) => {
    const user = UserRepository.findByEmail(email);
    if (!user) {
      throw new Error("Пользователь не найден");
    }

    // TODO: Сравнить хеши (пока сравниваем напрямую)
    if (user.password_hash !== passwordPlain) {
      throw new Error("Неверный пароль");
    }

    // Запоминаем ID текущего пользователя
    currentUserId = user.id;

    return user;
  },

  // Выход
  logout: () => {
    currentUserId = null;
    AsyncStorage.removeItem("savedUserId");
    console.log("Пользователь вышел из системы");
  },
  // Восстановить сессию при запуске приложения
  restoreSession: async () => {
    try {
      const savedId = await AsyncStorage.getItem("savedUserId");
      if (savedId) {
        currentUserId = savedId;
        return savedId; // Возвращаем ID, если нашли
      }
      return null;
    } catch (e) {
      return null;
    }
  },

  // Сохранить сессию (если галочка стоит)
  saveSession: async (userId: string) => {
    await AsyncStorage.setItem("savedUserId", userId);
  },

    // Смена пароля
  changePassword: (currentPassword: string, newPassword: string) => {
    const user = UserRepository.getProfile(); // Или найти по ID
    if (!user) throw new Error("Пользователь не найден");

    // TODO: Сравнить хеши (пока сравниваем напрямую)
    // Нам нужно достать текущий пароль из БД
    const dbUser = UserRepository.findByEmail(user.email);
    if (!dbUser || dbUser.password_hash !== currentPassword) {
      throw new Error("Неверный текущий пароль");
    }

    // Обновляем пароль в БД
    UserRepository.updatePassword(user.id, newPassword);
  },
};

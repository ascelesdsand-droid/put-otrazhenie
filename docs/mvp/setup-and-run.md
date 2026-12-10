# Инструкция по установке и запуску

## Стек технологий

- **Язык:** TypeScript
- **Фреймворк:** React Native (Expo SDK 58)
- **База данных:** SQLite (`expo-sqlite`)
- **Библиотеки:** `expo-camera`, `expo-location`, `expo-print`, `expo-sharing`, `expo-notifications`, `expo-media-library`, `@react-native-async-storage/async-storage`.
- **Навигация:** Expo Router.

## Запуск в режиме разработки (Expo Go)

1. Установите Node.js и npm.
2. Клонируйте репозиторий (или распакуйте архив).
3. В терминале выполните:
   ```bash
   npm install
   npx expo start
   ```
4. Отсканируйте QR-код в приложении Expo Go (Android/iOS).
## Сборка APK для Android ##
    Установите EAS CLI: npm install -g eas-cli.
    Войдите в аккаунт Expo: eas login.
    Выполните сборку: eas build -p android --profile preview.
    После завершения скачайте APK по ссылке и установите на телефон.
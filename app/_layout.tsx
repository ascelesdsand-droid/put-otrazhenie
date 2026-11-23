import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { initDatabase } from "../src/db/database";

/**
 * Корневой layout Expo Router.
 * Подключает SafeAreaProvider (отступы от выреза/статус-бара)
 * и стек навигации без системного header.
 */

export default function RootLayout() {
  useEffect(() => {
    // Инициализация базы данных при старте приложения
    initDatabase();
  }, []);

  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}

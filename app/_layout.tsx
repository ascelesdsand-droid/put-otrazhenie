import { UserRepository } from "@/repositories/UserRepository";
import { AuthService } from "@/services/AuthService";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "../src/contexts/AuthContext";
import { ThemeProvider } from "../src/contexts/ThemeContext";
import { initDatabase } from "../src/db/database";

function RootLayoutNav() {
  const { user, login } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true); // ← добавили

  useEffect(() => {
    const init = async () => {
      try {
        initDatabase();

        const savedId = await AuthService.restoreSession();
        if (savedId) {
          const userData = UserRepository.getProfile();
          if (userData) {
            login({
              id: userData.id,
              email: userData.email,
              name: userData.name,
            });
          }
        }
      } catch (e) {
        console.log("Ошибка восстановления сессии:", e);
      } finally {
        setIsLoading(false); // ← всегда снимаем загрузку
      }
    };

    init();
  }, []);

  useEffect(() => {
    // Ждём, пока закончится восстановление сессии
    if (isLoading) return;

    if (!user) {
      router.replace("/auth");
    } else {
      // Опционально: если пользователь уже залогинен и находится на /auth — можно кинуть на главную
      // router.replace("/");
    }
  }, [user, isLoading]);

  // Пока восстанавливаем сессию — ничего не показываем (или спиннер)
  if (isLoading) {
    return null; // или <View style={{flex:1, backgroundColor: '#000'}} />
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <SafeAreaProvider>
          <RootLayoutNav />
          <StatusBar style="dark" />
        </SafeAreaProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

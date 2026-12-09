//выезжающая панель боковая с профилем и навигацией

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { Alert, Pressable, Text, View } from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { t } from "../i18n";
import { UserRepository } from "../repositories/UserRepository";
import { AuthService } from "../services/AuthService";
import { burgerMenuStyles as styles } from "../styles/burgerMenu";
import { colors } from "../styles/colors";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

export function BurgerMenu({ isOpen, onClose }: Props) {
  if (!isOpen) return null; // если меню закрыто, ничего не рисуем
  const router = useRouter();
  const { user } = useAuth();
  const { logout } = useAuth();
  const profile = user ? UserRepository.getProfile() : null;

  return (
    <View style={styles.overlay}>
      {/* Затемнение, по клику на которое меню закрывается */}
      <Pressable style={{ flex: 1 }} onPress={onClose} />

      {/* Сама панель */}
      <View style={styles.menuContainer}>
        {/* Профиль */}
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color={colors.muted} />
          </View>
          <Text style={styles.userName}>
            {profile?.name || user?.name || t("burger.defaultUser")}
          </Text>
          <Text style={styles.userEmail}>
            {profile?.email || user?.email || ""}
          </Text>
        </View>

        {/* Список пунктов */}
        <Pressable
          style={styles.menuItem}
          onPress={() => {
            onClose();
            router.push("/profile");
          }}
        >
          <Ionicons name="person-outline" size={22} color={colors.text} />
          <Text style={styles.menuItemText}>{t("burger.profile")}</Text>
        </Pressable>

        <Pressable
          style={styles.menuItem}
          onPress={() => {
            onClose();
            router.push("/trash");
          }}
        >
          <Ionicons name="trash-outline" size={22} color={colors.text} />
          <Text style={styles.menuItemText}>{t("burger.trash")}</Text>
        </Pressable>

        <Pressable
          style={styles.menuItem}
          onPress={() => {
            onClose();
            router.push("/settings");
          }}
        >
          <Ionicons name="settings-outline" size={22} color={colors.text} />
          <Text style={styles.menuItemText}>{t("burger.settings")}</Text>
        </Pressable>

        <Pressable style={styles.menuItem} onPress={() => router.push("/help")}>
          <Ionicons name="help-circle-outline" size={22} color={colors.text} />
          <Text style={styles.menuItemText}>{t("burger.help")}</Text>
        </Pressable>

        <Pressable
          style={styles.menuItem}
          onPress={async () => {
            // 1. Спрашиваем подтверждение
            Alert.alert(t("profile.logoutTitle"), t("profile.logoutConfirm"), [
              { text: t("profile.cancel"), style: "cancel" },
              {
                text: t("profile.logout"),
                style: "destructive",
                onPress: async () => {
                  // 2. Очищаем сервис и контекст
                  AuthService.logout();
                  logout();
                  await AsyncStorage.removeItem("savedUserId");

                  // 3. Закрываем меню и переходим на вход
                  onClose();
                  router.replace("/auth");
                },
              },
            ]);
          }}
        >
          <Ionicons name="log-out-outline" size={22} color={colors.completed} />
          <Text style={[styles.menuItemText, styles.logoutText]}>
            {t("burger.logout")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

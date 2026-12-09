/**
 * settings.tsx
 * Экран настроек (список).
 */
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { colors } from "../src/styles/colors";
import { placeholderStyles as styles } from "../src/styles/placeholder";

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{t("settings.title")}</Text>
      </View>

      <View style={{ padding: 16 }}>
        {/* Доступы */}
        <Pressable
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 16,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
          onPress={() => router.push("/access")}
        >
          <Ionicons name="lock-closed-outline" size={24} color={colors.text} />
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={{ fontSize: 16, color: colors.text }}>
              {t("settings.access")}
            </Text>
            <Text style={{ fontSize: 12, color: colors.muted }}>
              {t("settings.accessDesc")}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </Pressable>

        {/* Уведомления (заглушка) */}
        <Pressable
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 16,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
          onPress={() => router.push("/notifications")}
        >
          <Ionicons
            name="notifications-outline"
            size={24}
            color={colors.text}
          />
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={{ fontSize: 16, color: colors.text }}>
              {t("settings.notifications")}
            </Text>
            <Text style={{ fontSize: 12, color: colors.muted }}>
              {t("settings.notificationsDesc")}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </Pressable>

        {/* Тема (заглушка) */}
        <Pressable
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 16,
          }}
          onPress={() => router.push("/theme")}
        >
          <Ionicons
            name="color-palette-outline"
            size={24}
            color={colors.text}
          />
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={{ fontSize: 16, color: colors.text }}>
              {t("settings.theme")}
            </Text>
            <Text style={{ fontSize: 12, color: colors.muted }}>
              {t("settings.themeDesc")}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </Pressable>
      </View>
    </View>
  );
}

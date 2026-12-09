/**
 * notifications.tsx
 * Экран настроек уведомлений.
 */
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { colors } from "../src/styles/colors";
import { placeholderStyles as styles } from "../src/styles/placeholder";

export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Состояния переключателей
  const [tripReminder, setTripReminder] = useState(true);
  const [noteReminder, setNoteReminder] = useState(false);
  const [exportReminder, setExportReminder] = useState(true);

  // Загружаем сохраненные настройки при открытии
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const saved = await AsyncStorage.getItem("notificationSettings");
        if (saved) {
          const parsed = JSON.parse(saved);
          setTripReminder(parsed.tripReminder ?? true);
          setNoteReminder(parsed.noteReminder ?? false);
          setExportReminder(parsed.exportReminder ?? true);
        }
      } catch (e) {
        console.log("Ошибка загрузки настроек уведомлений:", e);
      }
    };
    loadSettings();
  }, []);

  // Сохраняем настройки при изменении
  const saveSettings = async (key: string, value: boolean) => {
    const current = {
      tripReminder,
      noteReminder,
      exportReminder,
      [key]: value, // Обновляем нужный ключ
    };
    await AsyncStorage.setItem("notificationSettings", JSON.stringify(current));
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{t("settings.notificationsTitle")}</Text>
      </View>

      <View style={{ padding: 16 }}>
        {/* Напоминание о поездке */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 16,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, color: colors.text }}>
              {t("settings.notifTripReminder")}
            </Text>
            <Text style={{ fontSize: 12, color: colors.muted }}>
              {t("settings.notifTripReminderDesc")}
            </Text>
          </View>
          <Switch
            value={tripReminder}
            onValueChange={(val) => {
              setTripReminder(val);
              saveSettings("tripReminder", val);
            }}
            trackColor={{ false: "#767577", true: colors.accent }}
          />
        </View>

        {/* Напоминание о заметке */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 16,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, color: colors.text }}>
              {t("settings.notifNoteReminder")}
            </Text>
            <Text style={{ fontSize: 12, color: colors.muted }}>
              {t("settings.notifNoteReminderDesc")}
            </Text>
          </View>
          <Switch
            value={noteReminder}
            onValueChange={(val) => {
              setNoteReminder(val);
              saveSettings("noteReminder", val);
            }}
            trackColor={{ false: "#767577", true: colors.accent }}
          />
        </View>

        {/* Напоминание об экспорте */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 16,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, color: colors.text }}>
              {t("settings.notifExportReminder")}
            </Text>
            <Text style={{ fontSize: 12, color: colors.muted }}>
              {t("settings.notifExportReminderDesc")}
            </Text>
          </View>
          <Switch
            value={exportReminder}
            onValueChange={(val) => {
              setExportReminder(val);
              saveSettings("exportReminder", val);
            }}
            trackColor={{ false: "#767577", true: colors.accent }}
          />
        </View>
      </View>
    </View>
  );
}

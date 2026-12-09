/**
 * Экран выбора темы оформления.
 */
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../src/contexts/ThemeContext";
import { t } from "../src/i18n";
import { colors } from "../src/styles/colors";
import { placeholderStyles as styles } from "../src/styles/placeholder";

export default function ThemeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { themeMode, setThemeMode } = useTheme();

  const options: { key: "light" | "dark" | "system"; label: string }[] = [
    { key: "light", label: t("settings.themeLight") },
    { key: "dark", label: t("settings.themeDark") },
    { key: "system", label: t("settings.themeSystem") },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{t("settings.theme")}</Text>
      </View>

      <View style={{ padding: 16 }}>
        {options.map((opt) => (
          <Pressable
            key={opt.key}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 16,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
            onPress={() => setThemeMode(opt.key)}
          >
            <Text style={{ flex: 1, fontSize: 16, color: colors.text }}>
              {opt.label}
            </Text>
            {themeMode === opt.key && (
              <Ionicons name="checkmark" size={24} color={colors.accent} />
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

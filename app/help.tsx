/**
 * Экран с инструкцией по использованию приложения.
 */
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { ru } from "../src/i18n/ru";
import { colors } from "../src/styles/colors";
import { placeholderStyles as styles } from "../src/styles/placeholder";

export default function HelpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const sections = ru.help.sections;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{t("help.title")}</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text
          style={{
            fontSize: 16,
            color: colors.text,
            marginBottom: 20,
            fontStyle: "italic",
          }}
        >
          {t("help.intro")}
        </Text>

        {sections.map((section: any, index: number) => (
          <View
            key={index}
            style={{
              marginBottom: 20,
              paddingBottom: 16,
              borderBottomWidth: index === sections.length - 1 ? 0 : 1, // Линия между разделами, кроме последнего
              borderBottomColor: colors.border,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: colors.accent,
                marginBottom: 6,
              }}
            >
              {section.title}
            </Text>
            <Text style={{ fontSize: 14, color: colors.text, lineHeight: 20 }}>
              {section.text}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

//экран настройки и экпорта поездки в PDR заглушка

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { colors } from "../src/styles/colors";
import { exportStyles as styles } from "../src/styles/export";

export default function ExportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Шапка */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{t("export.title")}</Text>
      </View>

      {/* Контент */}
      <View style={styles.content}>
        {/* Обложка */}
        <View style={styles.coverContainer}>
          <Ionicons name="image-outline" size={32} color={colors.muted} />
          <Text style={styles.coverText}>{t("export.noCover")}</Text>
        </View>

        {/* Чекбоксы (пока просто визуальные) */}
        <Text style={styles.sectionTitle}>Что включить в PDF?</Text>

        <View style={styles.checkboxRow}>
          <Ionicons name="checkbox" size={24} color={colors.accent} />
          <Text style={styles.checkboxText}>{t("export.includePhotos")}</Text>
        </View>

        <View style={styles.checkboxRow}>
          <Ionicons name="checkbox" size={24} color={colors.accent} />
          <Text style={styles.checkboxText}>{t("export.includeNotes")}</Text>
        </View>
      </View>

      {/* Нижние кнопки */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
        <Pressable
          style={styles.btnSecondary}
          onPress={() => console.log("download pdf")}
        >
          <Text style={styles.btnTextSecondary}>{t("export.downloadPdf")}</Text>
        </Pressable>
        <Pressable
          style={styles.btnPrimary}
          onPress={() => console.log("share pdf")}
        >
          <Text style={styles.btnTextPrimary}>{t("export.sharePdf")}</Text>
        </Pressable>
      </View>
    </View>
  );
}

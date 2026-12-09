/**
 * export.tsx
 * Экран настройки и экспорта поездки в PDF.
 */
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Image, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { NoteRepository } from "../src/repositories/NoteRepository";
import { PhotoRepository } from "../src/repositories/PhotoRepository";
import { TripRepository } from "../src/repositories/TripRepository";
import { PdfExportService } from "../src/services/PdfExportService";
import { colors } from "../src/styles/colors";
import { exportStyles as styles } from "../src/styles/export";
import { formatLocalDate } from "../src/utils/date";

export default function ExportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  
  const [trip, setTrip] = useState<any>(null);
  const [notes, setNotes] = useState<any[]>([]);
  const [photos, setPhotos] = useState<any[]>([]);
  const [isExporting, setIsExporting] = useState(false);

  // Загружаем данные
  useEffect(() => {
    if (tripId) {
      const loadedTrip = TripRepository.getById(tripId);
      setTrip(loadedTrip);
      setNotes(NoteRepository.getByTripId(tripId));
      setPhotos(PhotoRepository.getByTripId(tripId));
    }
  }, [tripId]);

  const handleExport = async () => {
    if (!trip) return;
    setIsExporting(true);
    try {
      await PdfExportService.generateAndShare(
        trip.title,
        `${formatLocalDate(trip.startDate)} – ${formatLocalDate(trip.endDate)}`,
        trip.description || "",
        notes,
        photos
      );
    } catch (error) {
      Alert.alert(t("tripForm.errorTitle"), t("export.errorGenerate"));
    } finally {
      setIsExporting(false);
    }
  };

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
        <View style={styles.coverContainer}>
          {trip?.coverUri ? (
            <Image
              source={{ uri: trip.coverUri }}
              style={{ width: "100%", height: "100%", borderRadius: 12 }}
            />
          ) : (
            <>
              <Ionicons name="image-outline" size={32} color={colors.muted} />
              <Text style={styles.coverText}>{t("export.noCover")}</Text>
            </>
          )}
        </View>

        {trip && (
          <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10, color: colors.text }}>
            {trip.title}
          </Text>
        )}

        <Text style={styles.sectionTitle}>{t("export.include")}</Text>

        <View style={styles.checkboxRow}>
          <Ionicons name="checkbox" size={24} color={colors.accent} />
          <Text style={styles.checkboxText}>{t("export.includePhotos")} ({photos.length})</Text>
        </View>

        <View style={styles.checkboxRow}>
          <Ionicons name="checkbox" size={24} color={colors.accent} />
          <Text style={styles.checkboxText}>{t("export.includeNotes")} ({notes.length})</Text>
        </View>
      </View>

      {/* Нижние кнопки */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Pressable
          style={styles.btnSecondary}
          onPress={handleExport}
          disabled={isExporting}
        >
          <Text style={styles.btnTextSecondary}>{t("export.downloadPdf")}</Text>
        </Pressable>
        <Pressable
          style={styles.btnPrimary}
          onPress={handleExport}
          disabled={isExporting}
        >
          <Text style={styles.btnTextPrimary}>{t("export.sharePdf")}</Text>
        </Pressable>
      </View>
    </View>
  );
}
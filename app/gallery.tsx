/**
 * Экран общей галереи всех фото приложения.
 */
import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { PhotoRepository } from "../src/repositories/PhotoRepository";
import { TripRepository } from "../src/repositories/TripRepository";
import { colors } from "../src/styles/colors";
import { galleryStyles as styles } from "../src/styles/gallery";
import { FeedItem } from "../src/types";

type SortType = "dateDesc" | "dateAsc" | "location";
type FilterType = "all" | "noTrip";

export default function GalleryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [photos, setPhotos] = useState<FeedItem[]>([]);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [sort, setSort] = useState<SortType>("dateDesc");
  const [filter, setFilter] = useState<FilterType>("all");
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [isTripListOpen, setIsTripListOpen] = useState(false);
  const [trips, setTrips] = useState<any[]>([]); // Временный тип

  // Загружаем фото из БД с учетом сортировки и фильтра
  useFocusEffect(
    useCallback(() => {
      const loadPhotos = async () => {
        const loadedPhotos = PhotoRepository.getAll(sort, filter) as any;
        const existingPhotos: FeedItem[] = [];

        // Проверяем, что файлы физически существуют
        for (const photo of loadedPhotos) {
          if (!photo.uri) continue;
          const info = await FileSystem.getInfoAsync(photo.uri);
          if (info.exists) {
            existingPhotos.push(photo);
          } else {
            console.log("Файл не найден, пропускаем:", photo.uri);
          }
        }

        setPhotos(existingPhotos);
      };

      loadPhotos();
    }, [sort, filter]),
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Шапка */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{t("gallery.title")}</Text>
        <Pressable
          style={{ padding: 8 }}
          onPress={() => setIsSortMenuOpen(true)}
        >
          <Ionicons name="swap-vertical" size={24} color={colors.text} />
        </Pressable>
      </View>

      {/* Сетка фото */}
      {photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t("gallery.empty")}</Text>
        </View>
      ) : (
        <FlatList
          data={photos as Extract<FeedItem, { type: "photo" }>[]}
          keyExtractor={(item) => item.id}
          numColumns={3}
          contentContainerStyle={styles.grid}
          renderItem={({ item }) => (
            <Pressable
              style={styles.imageWrapper}
              onPress={() =>
                router.push({
                  pathname: "/photo-viewer",
                  params: { id: item.id },
                })
              }
              onLongPress={() => setSelectedPhotoId(item.id)}
            >
              {item.uri && (
                <Image source={{ uri: item.uri }} style={styles.image} />
              )}
            </Pressable>
          )}
        />
      )}

      {/* Меню сортировки */}
      {/* Меню сортировки */}
      {isSortMenuOpen && (
        <Pressable
          style={styles.menuOverlay}
          onPress={() => setIsSortMenuOpen(false)}
        >
          <Pressable style={styles.menuSheet} onPress={() => {}}>
            {/* Заголовок сортировки */}
            <Text
              style={{
                textAlign: "center",
                padding: 10,
                fontSize: 14,
                fontWeight: "bold",
                color: colors.muted,
              }}
            >
              {t("gallery.sortTitle")}
            </Text>

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setSort("dateDesc");
                setIsSortMenuOpen(false);
              }}
            >
              <Text style={styles.menuItemText}>
                {t("gallery.sortByDateDesc")}
              </Text>
            </Pressable>
            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setSort("dateAsc");
                setIsSortMenuOpen(false);
              }}
            >
              <Text style={styles.menuItemText}>
                {t("gallery.sortByDateAsc")}
              </Text>
            </Pressable>
            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setSort("location");
                setIsSortMenuOpen(false);
              }}
            >
              <Text style={styles.menuItemText}>
                {t("gallery.sortByLocation")}
              </Text>
            </Pressable>

            {/* Заголовок фильтра */}
            <Text
              style={{
                textAlign: "center",
                padding: 10,
                fontSize: 14,
                fontWeight: "bold",
                color: colors.muted,
                marginTop: 10,
                borderTopWidth: 1,
                borderTopColor: colors.border,
              }}
            >
              {t("gallery.filterTitle")}
            </Text>

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setFilter("all");
                setIsSortMenuOpen(false);
              }}
            >
              <Text style={styles.menuItemText}>{t("gallery.sortAll")}</Text>
            </Pressable>
            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setFilter("noTrip");
                setIsSortMenuOpen(false);
              }}
            >
              <Text style={styles.menuItemText}>{t("gallery.sortNoTrip")}</Text>
            </Pressable>

            {/* Кнопка отмены */}
            <Pressable
              style={[styles.menuItem, styles.menuCancel]}
              onPress={() => setIsSortMenuOpen(false)}
            >
              <Text style={styles.menuItemText}>{t("gallery.cancel")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      )}
      {/* Меню действий с фото */}
      {selectedPhotoId && (
        <Pressable
          style={styles.menuOverlay}
          onPress={() => setSelectedPhotoId(null)}
        >
          <Pressable style={styles.menuSheet} onPress={() => {}}>
            <Pressable
              style={styles.menuItem}
              onPress={() => {
                console.log("Поделиться");
                setSelectedPhotoId(null);
              }}
            >
              <Text style={styles.menuItemText}>{t("gallery.menuShare")}</Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                const allTrips = TripRepository.getAll();
                setTrips(allTrips);
                setIsTripListOpen(true);
              }}
            >
              <Text style={styles.menuItemText}>
                {t("gallery.menuAddToTrip")}
              </Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                PhotoRepository.softDelete(selectedPhotoId);
                setSelectedPhotoId(null);
                // обнов галерею после удаления
                const loaded = PhotoRepository.getAll(sort, filter) as any;
                setPhotos(loaded);
              }}
            >
              <Text style={[styles.menuItemText, { color: colors.completed }]}>
                {t("gallery.menuDelete")}
              </Text>
            </Pressable>

            <Pressable
              style={[styles.menuItem, styles.menuCancel]}
              onPress={() => setSelectedPhotoId(null)}
            >
              <Text style={styles.menuItemText}>{t("gallery.cancel")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      )}

      {/* Меню выбора поездки для привязки фото */}
      {isTripListOpen && (
        <Pressable
          style={styles.menuOverlay}
          onPress={() => setIsTripListOpen(false)}
        >
          <Pressable style={styles.menuSheet} onPress={() => {}}>
            <Text
              style={{
                textAlign: "center",
                padding: 10,
                fontSize: 18,
                fontWeight: "bold",
                color: colors.text,
              }}
            >
              {t("gallery.selectTrip")}
            </Text>

            {/* Оборачиваем список в ScrollView с ограничением высоты */}
            <ScrollView style={{ maxHeight: 400 }}>
              {trips.map((trip) => (
                <Pressable
                  key={trip.id}
                  style={styles.menuItem}
                  onPress={() => {
                    if (selectedPhotoId) {
                      PhotoRepository.assignToTrip(selectedPhotoId, trip.id);
                    }
                    setIsTripListOpen(false);
                    setSelectedPhotoId(null);

                    // Обновляем галерею
                    const loaded = PhotoRepository.getAll(sort, filter) as any;
                    setPhotos(loaded);
                  }}
                >
                  <Text style={styles.menuItemText}>{trip.title}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Pressable
              style={[styles.menuItem, styles.menuCancel]}
              onPress={() => setIsTripListOpen(false)}
            >
              <Text style={styles.menuItemText}>{t("gallery.cancel")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      )}
    </View>
  );
}

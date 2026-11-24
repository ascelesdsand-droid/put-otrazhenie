//Экран общей галереи всех фото приложения.

import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, FlatList, Image, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { PhotoRepository } from "../src/repositories/PhotoRepository";
import { colors } from "../src/styles/colors";
import { galleryStyles as styles } from "../src/styles/gallery";
import { FeedItem } from "../src/types";

export default function GalleryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [photos, setPhotos] = useState<FeedItem[]>([]);

  // Загружаем фото из БД каждый раз, когда открываем экран
  useFocusEffect(
    useCallback(() => {
      const loadPhotos = async () => {
        const loadedPhotos = PhotoRepository.getAll() as Extract<
          FeedItem,
          { type: "photo" }
        >[];
        const existingPhotos: FeedItem[] = []; // <-- Указываем тип массива

        for (const photo of loadedPhotos) {
          if (!photo.uri) continue;

          // Проверяем, существует ли файл по этому пути
          const info = await FileSystem.getInfoAsync(photo.uri);
          if (info.exists) {
            existingPhotos.push(photo);
          } else {
            console.log("Файл не найден, пропускаем:", photo.uri);
            // TODO: В будущем здесь можно удалять запись из БД
          }
        }

        setPhotos(existingPhotos as any); // Приводим тип для TS
      };

      loadPhotos();
    }, []),
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Шапка */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{t("gallery.title")}</Text>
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
                  params: { id: item.id }, // <-- Передаем ID, а не URI
                })
              }
              onLongPress={async () => {
                try {
                  // TODO: Здесь будет вызов expo-sharing, когда мы его подключим.
                  // Пока просто выводим в консоль путь к реальному файлу.
                  console.log("Поделиться реальным фото:", item.uri);
                  Alert.alert(
                    "Поделиться",
                    "Функция появится в следующем обновлении",
                  );
                } catch (error) {
                  Alert.alert("Ошибка", "Не удалось поделиться фото");
                }
              }}
            >
              {item.uri && (
                <Image source={{ uri: item.uri }} style={styles.image} />
              )}
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

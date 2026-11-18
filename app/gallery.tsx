//Экран общей галереи всех фото приложения.

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Alert, FlatList, Image, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { colors } from "../src/styles/colors";
import { galleryStyles as styles } from "../src/styles/gallery";

// Пока  заглушки
const MOCK_PHOTOS = [
  "https://picsum.photos/id/1015/400/400",
  "https://picsum.photos/id/1016/400/400",
  "https://picsum.photos/id/1018/400/400",
  "https://picsum.photos/id/1019/400/400",
  "https://picsum.photos/id/1021/400/400",
  "https://picsum.photos/id/1022/400/400",
  "https://picsum.photos/id/1024/400/400",
  "https://picsum.photos/id/1025/400/400",
  "https://picsum.photos/id/1026/400/400",
];

export default function GalleryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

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
      {MOCK_PHOTOS.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t("gallery.empty")}</Text>
        </View>
      ) : (
        <FlatList
          data={MOCK_PHOTOS}
          keyExtractor={(item, index) => index.toString()}
          numColumns={3} // 3 колонки
          contentContainerStyle={styles.grid}
          renderItem={({ item }) => (
            <Pressable
              style={styles.imageWrapper}
              // Короткое нажатие — открываем просмотр
              onPress={() =>
                router.push({
                  pathname: "/photo-viewer",
                  params: { uri: item },
                })
              }
              // Долгое нажатие — системное "Поделиться"
              onLongPress={async () => {
                try {
                  // В реальном приложении тут будет путь к локальному файлу.
                  // Для теста (картинки из интернета) системное меню может не сработать,
                  // так как Sharing работает с локальными файлами на телефоне.
                  // Но мы пропишем логику:
                  console.log("Поделиться фото:", item);
                  // await Sharing.shareAsync(item); // Раскомментируем, когда будут локальные фото
                } catch (error) {
                  Alert.alert("Ошибка", "Не удалось поделиться фото");
                }
              }}
            >
              <Image source={{ uri: item }} style={styles.image} />
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

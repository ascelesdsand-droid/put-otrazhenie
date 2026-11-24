import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PhotoRepository } from "../src/repositories/PhotoRepository"; // <-- Импорт
import { photoViewerStyles as styles } from "../src/styles/photoViewer";

export default function PhotoViewerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>(); // <-- Получаем ID

  // Находим фото в базе по ID
  const allPhotos = PhotoRepository.getAll();
  const photo = PhotoRepository.getById(id);
  const uri = photo?.uri;

  console.log("ID фото:", id);
  console.log("Путь из БД:", uri);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={28} color="#FFF" />
        </Pressable>
      </View>
      <View style={styles.imageContainer}>
        {uri ? (
          <Image
            source={{ uri: uri }}
            style={styles.image}
            resizeMode="contain"
            onError={(e) => console.log("ОШИБКА IMAGE:", e.nativeEvent.error)}
          />
        ) : (
          <Text style={{ color: "#FFF" }}>Фото не найдено</Text>
        )}
      </View>
    </View>
  );
}

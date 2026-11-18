 //Экран для создания снимка или выбора фото из галереи.

import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { cameraStyles as styles } from "../src/styles/camera";
import { colors } from "../src/styles/colors";

export default function CameraScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<"back" | "front">("back");

  // Если разрешение еще не получено
  if (!permission) {
    return <View style={styles.container} />;
  }

  // Если доступ к камере запрещен
  if (!permission.granted) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, justifyContent: "center", alignItems: "center" }]}>
        <Text style={{ color: "#FFF", textAlign: "center", marginBottom: 20 }}>
          Нужен доступ к камере
        </Text>
        <Pressable onPress={requestPermission} style={{ backgroundColor: colors.accent, padding: 12, borderRadius: 8 }}>
          <Text style={{ color: "#FFF" }}>Разрешить</Text>
        </Pressable>
      </View>
    );
  }

  // Функция съемки
  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      console.log("Фото сделано:", photo?.uri);
      // Пока просто возвращаемся назад с логом
      router.back(); 
    }
  };

  // Функция выбора из галереи
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) {
      console.log("Фото из галереи:", result.assets[0].uri);
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
        {/* Строка статуса геолокации (без фона) */}
        <View style={styles.geoStatusContainer}>
          <Text style={styles.geoStatusText}>{t("camera.geoOn")}</Text>
        </View>

        {/* Верхняя панель */}
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <Pressable style={styles.closeButton} onPress={() => router.back()}>
            <Ionicons name="close" size={28} color="#FFF" />
          </Pressable>
          <Pressable style={styles.closeButton} onPress={() => setFacing(facing === "back" ? "front" : "back")}>
            <Ionicons name="camera-reverse" size={28} color="#FFF" />
          </Pressable>
        </View>

        {/* Кнопка "+ Подпись" (смещена вправо) */}
        <Pressable style={styles.captionButton} onPress={() => console.log("add caption")}>
          <Text style={styles.captionText}>{t("camera.addCaption")}</Text>
        </Pressable>

        {/* Нижняя панель */}
        <View style={[styles.controls, { paddingBottom: insets.bottom + 20 }]}>
          {/* Кнопка галереи */}
          <Pressable style={styles.galleryButton} onPress={pickImage}>
            <Ionicons name="images" size={32} color="#FFF" />
          </Pressable>

          {/* Кнопка съемки */}
          <Pressable style={styles.captureButton} onPress={takePicture}>
            <View style={styles.captureInner} />
          </Pressable>

          {/* Пустое место для симметрии */}
          <View style={{ width: 56 }} />
        </View>
      </CameraView>
    </View>
  );
}
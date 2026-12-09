//Экран для создания снимка или выбора фото из галереи.

import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { PhotoRepository } from "../src/repositories/PhotoRepository";
import { LocationService } from "../src/services/LocationService";
import { cameraStyles as styles } from "../src/styles/camera";
import { colors } from "../src/styles/colors";

export default function CameraScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<"back" | "front">("back");
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const [caption, setCaption] = useState("");
  const [isCaptionOpen, setIsCaptionOpen] = useState(false);
  const [geoStatus, setGeoStatus] = useState<"granted" | "denied" | "off">(
    "off",
  );
  const [isTakingPicture, setIsTakingPicture] = useState(false);

  useEffect(() => {
    const checkGeo = async () => {
      try {
        // 1. Службы геолокации включены?
        const servicesEnabled = await LocationService.isServicesEnabled();
        if (!servicesEnabled) {
          setGeoStatus("off");
          return;
        }

        // 2. Пробуем получить координаты (внутри запросит разрешение, если нужно)
        const result = await LocationService.getCurrentLocation();

        if ("error" in result) {
          if (result.error === "off") {
            setGeoStatus("off");
          } else {
            setGeoStatus("denied");
          }
        } else if ("latitude" in result) {
          setGeoStatus("granted");
        } else {
          setGeoStatus("denied");
        }
      } catch (e) {
        console.log("Ошибка проверки гео:", e);
        setGeoStatus("denied");
      }
    };

    checkGeo();
  }, []);
  // Если разрешение еще не получено
  if (!permission) {
    return <View style={styles.container} />;
  }

  // Если доступ к камере запрещен
  if (!permission.granted) {
    return (
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <Text style={{ color: "#FFF", textAlign: "center", marginBottom: 20 }}>
          Нужен доступ к камере
        </Text>
        <Pressable
          onPress={requestPermission}
          style={{
            backgroundColor: colors.accent,
            padding: 12,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "#FFF" }}>Разрешить</Text>
        </Pressable>
      </View>
    );
  }

  // Функция съемки
  const takePicture = async () => {
    // Обнов статус GPS перед съемкой
    // const servicesEnabled = await LocationService.isServicesEnabled();
    // if (!servicesEnabled) {
    //   setGeoStatus("off");
    // } else {
    //   setGeoStatus("granted"); // Или проверять разрешение, если нужно
    // } Не работает TODO

    if (!cameraRef.current || isTakingPicture) return;
    setIsTakingPicture(true);

    try {
      const photo = await cameraRef.current.takePictureAsync();
      console.log("Фото сделано:", photo?.uri);

      if (photo?.uri) {
        const fileName = `photo_${Date.now()}.jpg`;
        const newPath = FileSystem.documentDirectory + fileName;

        await FileSystem.copyAsync({ from: photo.uri, to: newPath });
        console.log("Файл скопирован:", newPath);

        const location = await LocationService.getCurrentLocation();

        let locationName: string | undefined = undefined;
        let lat: number | undefined = undefined;
        let lon: number | undefined = undefined;

        if (
          location &&
          "latitude" in location &&
          "longitude" in location &&
          typeof location.latitude === "number" &&
          typeof location.longitude === "number"
        ) {
          lat = location.latitude;
          lon = location.longitude;

          locationName = await LocationService.getAddressFromCoords(lat, lon);
        }

        PhotoRepository.create({
          tripId: tripId || null,
          filePath: newPath,
          caption: caption || undefined,
          latitude: lat,
          longitude: lon,
          location: locationName,
        });
        setCaption(""); // Очищаем подпись для следующего фото
        setIsCaptionOpen(false); // Закрываем поле подписи

        console.log("Сохранено в БД!");
        console.log("Сохраняю фото с tripId:", tripId);
      }
    } catch (error) {
      console.error("ОШИБКА ПРИ СОХРАНЕНИИ ФОТО:", error);
    } finally {
      setIsTakingPicture(false);
    }
  };

  // Функция выбора из галереи
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false, //  false, чтобы не срезать EXIF
        quality: 1,
        exif: true, // запрос EXIF
      });

      if (result.canceled || !result.assets?.[0]?.uri) return;

      const asset = result.assets[0];
      const selectedUri = asset.uri;
      console.log("Фото из галереи:", selectedUri);

      // Копируем во внутреннее хранилище приложения
      const fileName = `photo_${Date.now()}.jpg`;
      const newPath = FileSystem.documentDirectory + fileName;
      await FileSystem.copyAsync({ from: selectedUri, to: newPath });
      console.log("Файл из галереи скопирован:", newPath);

      // ОБРАБОТКА EXIF
      let latitude = undefined;
      let longitude = undefined;
      let locationName = undefined;
      let takenAt = new Date().toISOString(); // По умолчанию — сейчас

      if (asset.exif) {
        console.log("EXIF данные:", asset.exif);

        // Координаты
        if (asset.exif.GPSLatitude && asset.exif.GPSLongitude) {
          latitude = asset.exif.GPSLatitude;
          longitude = asset.exif.GPSLongitude;
          if (
            asset.exif.GPSLatitude &&
            asset.exif.GPSLongitude &&
            asset.exif.GPSLatitude !== 0 &&
            asset.exif.GPSLongitude !== 0
          ) {
            latitude = asset.exif.GPSLatitude;
            longitude = asset.exif.GPSLongitude;
            const addr = await LocationService.getAddressFromCoords(
              latitude,
              longitude,
            );
            if (addr !== "Неизвестное место") locationName = addr;
          }
        }

        // Дата съемки
        if (asset.exif.DateTimeOriginal) {
          const parts = asset.exif.DateTimeOriginal.split(" ");
          if (parts.length === 2) {
            const dateStr = parts[0].replace(/:/g, "-");
            takenAt = `${dateStr}T${parts[1]}.000Z`;
          }
        }
      }
      console.log("Передаю в create tripId:", tripId);

      PhotoRepository.create({
        tripId: tripId || null,
        filePath: newPath,
        caption: caption || undefined,
        latitude: latitude,
        longitude: longitude,
        location: locationName,
        takenAt: takenAt,
      });

      console.log("Фото из галереи сохранено с EXIF!");
      router.back();
    } catch (error) {
      console.error("ОШИБКА ПРИ ВЫБОРЕ ФОТО:", error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Камера на весь экран */}
      <CameraView style={styles.camera} facing={facing} ref={cameraRef} />

      {/* Весь интерфейс поверх камеры (абсолютное позиционирование) */}
      <View style={StyleSheet.absoluteFill}>
        {/*строка геолокации */}
        <View style={styles.geoStatusContainer}>
          <Text style={styles.geoStatusText}>
            {geoStatus === "granted" && t("camera.geoOn")}
            {geoStatus === "off" && t("camera.geoOff")}
            {geoStatus === "denied" && t("camera.geoDenied")}
          </Text>
        </View>

        {/* верхняя панель */}
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <Pressable style={styles.closeButton} onPress={() => router.back()}>
            <Ionicons name="close" size={28} color="#FFF" />
          </Pressable>
          <Pressable
            style={styles.closeButton}
            onPress={() => setFacing(facing === "back" ? "front" : "back")}
          >
            <Ionicons name="camera-reverse" size={28} color="#FFF" />
          </Pressable>
        </View>

        {/* 3. Кнопка "+ Подпись" или поле ввода */}
        {isCaptionOpen ? (
          <View
            style={{
              position: "absolute",
              bottom: 140,
              left: 20,
              right: 20,
              backgroundColor: "rgba(0,0,0,0.7)",
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <TextInput
              style={{ color: "#FFF", fontSize: 16, flex: 1 }}
              placeholder={t("camera.captionPlaceholder")}
              placeholderTextColor="#999"
              value={caption}
              onChangeText={setCaption}
              autoFocus
              // Можно оставить onBlur, но основная кнопка закрытия — ниже
              onBlur={() => {
                // если пусто — закрываем
                if (!caption.trim()) {
                  setIsCaptionOpen(false);
                }
              }}
            />

            {/* Кнопка всегда видна, когда поле открыто */}
            <Pressable
              onPress={() => {
                // если ничего не написали — просто закрываем
                if (!caption.trim()) {
                  setCaption("");
                }
                setIsCaptionOpen(false);
              }}
              style={{ padding: 5, marginLeft: 8 }}
            >
              <Ionicons
                name={caption.trim() ? "checkmark-circle" : "close-circle"}
                size={28}
                color={caption.trim() ? colors.accent : "#999"}
              />
            </Pressable>
          </View>
        ) : (
          <Pressable
            style={styles.captionButton}
            onPress={() => setIsCaptionOpen(true)}
          >
            <Text style={styles.captionText}>
              {caption ? t("camera.captionSaved") : t("camera.addCaption")}
            </Text>
          </Pressable>
        )}

        {/* Нижняя панель */}
        <View
          style={[
            styles.controls,
            {
              paddingBottom: insets.bottom + 20,
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
            },
          ]}
        >
          <Pressable style={styles.galleryButton} onPress={pickImage}>
            <Ionicons name="images" size={32} color="#FFF" />
          </Pressable>

          <Pressable
            style={styles.captureButton}
            onPress={takePicture}
            disabled={isTakingPicture} // Блокируем кнопку, если идет съемка
          >
            <View style={styles.captureInner} />
          </Pressable>

          <View style={{ width: 56 }} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

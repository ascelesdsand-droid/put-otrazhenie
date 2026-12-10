//экран создания новой заметки

import { LocationService } from "@/services/LocationService";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { NoteRepository } from "../src/repositories/NoteRepository";
import { colors } from "../src/styles/colors";
import { noteStyles as styles } from "../src/styles/note";

export default function NoteScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState("");
  const { tripId, noteId } = useLocalSearchParams<{
    tripId?: string;
    noteId?: string;
  }>();

  const [location, setLocation] = useState("");
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [isLocationEditing, setIsLocationEditing] = useState(false);

  useEffect(() => {
    if (noteId) {
      const note = NoteRepository.getById(noteId);
      if (note) {
        setText(note.text);
        setLocation(note.location_name || "");
      }
    }
  }, [noteId]);

  useEffect(() => {
    if (!noteId) {
      const fetchLocation = async () => {
        const coords = await LocationService.getCurrentLocation();
        if (
          coords &&
          "latitude" in coords &&
          "longitude" in coords &&
          typeof coords.latitude === "number" &&
          typeof coords.longitude === "number"
        ) {
          const address = await LocationService.getAddressFromCoords(
            coords.latitude,
            coords.longitude,
          );
          setLocation(address);
        }
      };
      fetchLocation();
    }
  }, [noteId]);

  const handleSave = () => {
    if (text.trim() === "" || !tripId) return; // Не сохраняем пустую заметку
    if (noteId) {
      NoteRepository.update(noteId, text, location);
    } else {
      NoteRepository.create({ tripId, text, location });
    }
    router.back(); // Возвращаемся на экран поездки
  };

  const handleLocationSubmit = async () => {
    // Проверяем, ввел ли пользователь координаты (например, "51.5074, -0.1278")
    const coordRegex = /^(-?\d+(\.\d+)?)[,\s]+(-?\d+(\.\d+)?)$/;
    const match = location.match(coordRegex);

    if (match) {
      const lat = parseFloat(match[1]);
      const lon = parseFloat(match[3]);

      // ПРОВЕРКА ДИАПАЗОНА
      if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
        Alert.alert(t("tripForm.errorTitle"), t("note.errorInvalidCoords"));
        return; // Не закрываем поле, чтобы пользователь исправил
      }

      // Если всё ок — превращаем в адрес
      const address = await LocationService.getAddressFromCoords(lat, lon);
      setLocation(address);
    }

    setIsLocationEditing(false);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Шапка */}
      <View style={styles.header}>
        {isLocationEditing ? (
          // Режим ввода локации
          <>
            <Pressable onPress={() => setIsLocationEditing(false)}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </Pressable>
            <TextInput
              style={{
                flex: 1,
                fontSize: 18,
                color: colors.text,
                marginHorizontal: 10,
              }}
              placeholder={t("note.locationPlaceholder")}
              value={location}
              onChangeText={setLocation}
              autoFocus
            />
            <Pressable onPress={handleLocationSubmit}>
              <Ionicons name="checkmark" size={24} color={colors.accent} />
            </Pressable>
          </>
        ) : (
          // Обычная шапка
          <>
            <Pressable onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </Pressable>
            <Text style={styles.headerTitle}>
              {noteId ? t("note.titleEdit") : t("note.titleNew")}
            </Text>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <Pressable onPress={() => setIsLocationEditing(true)}>
                <Ionicons
                  name="location-outline"
                  size={24}
                  color={colors.text}
                />
              </Pressable>
              <Pressable style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveText}>{t("note.save")}</Text>
              </Pressable>
            </View>
          </>
        )}
      </View>

      {/* Основная часть */}
      <View style={styles.content}>
        <TextInput
          style={styles.textInput}
          placeholder={t("note.placeholder")}
          placeholderTextColor={colors.muted}
          multiline // Позволяет писать много текста
          value={text}
          onChangeText={setText}
          autoFocus // Сразу открывает клавиатуру
        />
        {location && !isLocationEditing && (
          <Pressable
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: 10,
              padding: 10,
              backgroundColor: colors.border,
              borderRadius: 8,
            }}
            onPress={() => setIsLocationEditing(true)}
          >
            <Ionicons name="location" size={16} color={colors.accent} />
            <Text style={{ marginLeft: 8, color: colors.text, fontSize: 14 }}>
              {location}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

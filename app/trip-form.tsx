//Форма создания и редактирования поездки (универсальная).

import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker"; //для дат выбор
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { TripRepository } from "../src/repositories/TripRepository";
import { NotificationService } from "../src/services/NotificationService";
import { colors } from "../src/styles/colors";
import { tripFormStyles as styles } from "../src/styles/tripForm";

import { PhotoRepository } from "../src/repositories/PhotoRepository";

export default function TripFormScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [appPhotos, setAppPhotos] = useState<any[]>([]);
  const [isAppGalleryOpen, setIsAppGalleryOpen] = useState(false);

  // Если есть id — значит  существующую поездку
  const isEditMode = !!id;

  // Состояния для полей
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<{
    title?: boolean;
    startDate?: boolean;
    endDate?: boolean;
    dateRange?: boolean;
  }>({});
  const [isCoverMenuOpen, setIsCoverMenuOpen] = useState(false);
  const [coverUri, setCoverUri] = useState<string | null>(null);

  const loadAppPhotos = () => {
    const photos = PhotoRepository.getAll(); // Берем все фото пользователя
    setAppPhotos(photos);
    setIsAppGalleryOpen(true);
  };

  useEffect(() => {
    if (isEditMode && id) {
      const existingTrip = TripRepository.getById(id);
      if (existingTrip) {
        setTitle(existingTrip.title);
        setStartDate(existingTrip.startDate);
        setEndDate(existingTrip.endDate);
        setDescription(existingTrip.description || "");
        setCoverUri(existingTrip.coverUri || null);
      }
    }
  }, [id, isEditMode]);
  const pickFromPhone = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [16, 9], // Горизонтальная обложка
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0].uri) {
      setCoverUri(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    // 1. Сбрасываем старые ошибки
    const newErrors: any = {};

    // 2. Проверяем обязательные поля
    if (!title.trim()) newErrors.title = true;
    if (!startDate) newErrors.startDate = true;
    if (!endDate) newErrors.endDate = true;

    // 3. Проверяем логику дат (начало не позже конца)
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      newErrors.dateRange = true;
    }
    // Проверяем пересечение с другими поездками
    if (startDate && endDate) {
      const hasOverlap = TripRepository.checkDateOverlap(
        startDate,
        endDate,
        isEditMode ? id : undefined,
      );
      if (hasOverlap) {
        newErrors.dateOverlap = true; // Новое поле для ошибки
      }
    }

    // 4. Если есть ошибки — показываем их и НЕ сохраняем
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      if (newErrors.dateRange) {
        Alert.alert(t("tripForm.errorTitle"), t("tripForm.errorDateRange"));
      } else if (newErrors.dateOverlap) {
        Alert.alert(t("tripForm.errorTitle"), t("tripForm.errorDateOverlap"));
      } else {
        Alert.alert(t("tripForm.errorTitle"), t("tripForm.errorRequired"));
      }
      return;
    }

    // 5. Если всё ок — сохраняем
    setErrors({});

    if (isEditMode && id) {
      TripRepository.update(id, {
        title,
        description,
        startDate,
        endDate,
        coverUri: coverUri || undefined,
      });
    } else {
      // Создаем поездку и сохраняем результат в переменную
      const newTrip = TripRepository.create({
        title,
        description,
        startDate,
        endDate,
        coverUri: coverUri || undefined,
      });

      // Планируем уведомление для новой поездки
      NotificationService.requestPermission().then((granted) => {
        if (granted) {
          NotificationService.scheduleTripReminder(
            newTrip.id,
            title,
            startDate,
          );
        }
      });
    }

    router.back();
  };
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const onChangeStartDate = (event: any, selectedDate?: Date) => {
    setShowStartPicker(Platform.OS === "ios"); //На iOS календарь не закрывается сам
    if (selectedDate) {
      //Форматируем в YYYY-MM-DD
      setStartDate(selectedDate.toISOString().split("T")[0]);
    }
  };
  const onChangeEndDate = (event: any, selectedDate?: Date) => {
    setShowEndPicker(Platform.OS === "ios");
    if (selectedDate) {
      setEndDate(selectedDate.toISOString().split("T")[0]);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Шапка */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>
          {isEditMode ? t("tripForm.titleEdit") : t("tripForm.titleNew")}
        </Text>
        <Pressable onPress={handleSave}>
          <Text
            style={{ color: colors.accent, fontSize: 16, fontWeight: "600" }}
          >
            {t("tripForm.save")}
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Обложка */}
        <Pressable
          style={styles.coverPlaceholder}
          onPress={() => setIsCoverMenuOpen(true)}
        >
          {coverUri ? (
            <Image
              source={{ uri: coverUri }}
              style={{ width: "100%", height: "100%", borderRadius: 12 }}
            />
          ) : (
            <>
              <Ionicons name="image-outline" size={32} color={colors.muted} />
              <Text style={styles.coverText}>{t("tripForm.addCover")}</Text>
            </>
          )}
        </Pressable>

        {/* Название */}
        <TextInput
          style={[
            styles.input,
            errors.title && { borderColor: "red", borderWidth: 2 },
          ]}
          placeholder={t("tripForm.titlePlaceholder")}
          placeholderTextColor={colors.muted}
          value={title}
          onChangeText={setTitle}
        />

        {/* Даты */}
        <Text style={styles.label}>{t("tripForm.datesLabel")}</Text>
        <View style={styles.row}>
          {/* Дата начала */}
          <View style={{ flex: 1 }}>
            <Text style={styles.dateLabel}>{t("tripForm.startDate")}</Text>
            <Pressable
              style={[
                styles.dateInput,
                errors.startDate && { borderColor: "red", borderWidth: 2 },
              ]}
              onPress={() => setShowStartPicker(true)}
            >
              <Text style={{ color: startDate ? colors.text : colors.muted }}>
                {startDate || t("tripForm.selectDate")}
              </Text>
            </Pressable>
            {showStartPicker && (
              <DateTimePicker
                value={startDate ? new Date(startDate) : new Date()}
                mode="date"
                display="default"
                onValueChange={onChangeStartDate}
              />
            )}
          </View>

          {/* Дата окончания */}
          <View style={{ flex: 1 }}>
            <Text style={styles.dateLabel}>{t("tripForm.endDate")}</Text>
            <Pressable
              style={[
                styles.dateInput,
                errors.endDate && { borderColor: "red", borderWidth: 2 },
              ]}
              onPress={() => setShowEndPicker(true)}
            >
              <Text style={{ color: endDate ? colors.text : colors.muted }}>
                {endDate || t("tripForm.selectDate")}
              </Text>
            </Pressable>
            {showEndPicker && (
              <DateTimePicker
                value={endDate ? new Date(endDate) : new Date()}
                mode="date"
                display="default"
                onValueChange={onChangeEndDate}
              />
            )}
          </View>
        </View>

        {/* Описание */}
        <Text style={styles.label}>{t("tripForm.descriptionLabel")}</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder={t("tripForm.descriptionPlaceholder")}
          placeholderTextColor={colors.muted}
          multiline
          value={description}
          onChangeText={setDescription}
        />
      </ScrollView>
      {/* Меню выбора обложки */}
      {isCoverMenuOpen && (
        <Pressable
          style={styles.menuOverlay}
          onPress={() => setIsCoverMenuOpen(false)}
        >
          <Pressable style={styles.menuSheet} onPress={() => {}}>
            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setIsCoverMenuOpen(false);
                pickFromPhone();
              }}
            >
              <Text style={styles.menuItemText}>
                {t("tripForm.coverFromPhone")}
              </Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setIsCoverMenuOpen(false);
                loadAppPhotos();
              }}
            >
              <Text style={styles.menuItemText}>
                {t("tripForm.coverFromApp")}
              </Text>
            </Pressable>

            <Pressable
              style={[styles.menuItem, styles.menuCancel]}
              onPress={() => setIsCoverMenuOpen(false)}
            >
              <Text style={styles.menuItemText}>{t("tripForm.cancel")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      )}
      {/* Галерея приложения (выбор обложки) */}
      {isAppGalleryOpen && (
        <Pressable
          style={styles.menuOverlay}
          onPress={() => setIsAppGalleryOpen(false)}
        >
          <Pressable
            style={[styles.menuSheet, { maxHeight: "80%" }]}
            onPress={() => {}}
          >
            <Text
              style={{
                textAlign: "center",
                padding: 10,
                fontSize: 18,
                fontWeight: "bold",
                color: colors.text,
              }}
            >
              {t("tripForm.coverFromApp")}
            </Text>

            <ScrollView>
              <View
                style={{ flexDirection: "row", flexWrap: "wrap", padding: 10 }}
              >
                {appPhotos.map((photo) => (
                  <Pressable
                    key={photo.id}
                    style={{ width: "33%", aspectRatio: 1, padding: 2 }}
                    onPress={() => {
                      setCoverUri(photo.uri);
                      setIsAppGalleryOpen(false);
                    }}
                  >
                    <Image
                      source={{ uri: photo.uri }}
                      style={{ width: "100%", height: "100%", borderRadius: 8 }}
                    />
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <Pressable
              style={[styles.menuItem, styles.menuCancel]}
              onPress={() => setIsAppGalleryOpen(false)}
            >
              <Text style={styles.menuItemText}>{t("tripForm.cancel")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      )}
    </View>
  );
}

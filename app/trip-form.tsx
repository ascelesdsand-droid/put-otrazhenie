//Форма создания и редактирования поездки (универсальная).

import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker"; //для дат выбор
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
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
import { colors } from "../src/styles/colors";
import { tripFormStyles as styles } from "../src/styles/tripForm";

export default function TripFormScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();

  // Если есть id — значит  существующую поездку
  const isEditMode = !!id;

  // Состояния для полей
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (isEditMode && id) {
      const existingTrip = TripRepository.getById(id);
      if (existingTrip) {
        setTitle(existingTrip.title);
        setStartDate(existingTrip.startDate);
        setEndDate(existingTrip.endDate);
        setDescription(existingTrip.description || "");
      }
    }
  }, [id, isEditMode]);

  const handleSave = () => {
    console.log("Кнопка Сохранить нажата!");

    if (!title || !startDate || !endDate) {
      console.log("Заполните обязательные поля");
      return; // Пока просто не сохраняем, если пусто
    }

    if (isEditMode && id) {
      // Если есть ID — обновление
      TripRepository.update(id, { title, description, startDate, endDate });
    } else {
      // Если нет ID — создать новую
      console.log("Вызываю TripRepository.create", {
        title,
        startDate,
        endDate,
      });
      TripRepository.create({ title, description, startDate, endDate });
    }

    router.back(); //на главный экран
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
        {/* Заглушка обложки */}
        <Pressable
          style={styles.coverPlaceholder}
          onPress={() => console.log("add cover")}
        >
          <Ionicons name="image-outline" size={32} color={colors.muted} />
          <Text style={styles.coverText}>Добавить обложку</Text>
        </Pressable>

        {/* Название */}
        <Text style={styles.label}>{t("tripForm.titleLabel")}</Text>
        <TextInput
          style={styles.input}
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
              style={styles.dateInput}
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
              style={styles.dateInput}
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
    </View>
  );
}

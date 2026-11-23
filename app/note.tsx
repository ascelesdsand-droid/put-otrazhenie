//экран создания новой заметки

import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { colors } from "../src/styles/colors";
import { noteStyles as styles } from "../src/styles/note";
import { NoteRepository } from "../src/repositories/NoteRepository";
import{db} from "../src/db/database";

export default function NoteScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState("");
  const { tripId,noteId } = useLocalSearchParams<{ tripId?: string;noteId?:string }>();
  
  useEffect(() => {
    if (noteId) {
      // Если есть noteId, значит мы редактируем. 
      // Нам нужно достать текст этой заметки из БД.
      // Пока мы не сделали метод getById для заметок, сделаем запрос напрямую:
      const note = db.getFirstSync<any>(
        `SELECT text FROM notes WHERE id = ?`, [noteId]
      );
      if (note) setText(note.text);
    }
  }, [noteId]);

  const handleSave = () => {
    if (text.trim() === "" || !tripId) return; // Не сохраняем пустую заметку
    if (noteId) {
        NoteRepository.update(noteId,text );}
        else{
    NoteRepository.create({tripId, text});
        }
    router.back(); // Возвращаемся на экран поездки
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Шапка */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{t("note.titleNew")}</Text>
        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveText}>{t("note.save")}</Text>
        </Pressable>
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

        {/* Кнопка локации */}
        <Pressable style={styles.locationButton} onPress={() => console.log("add location")}>
          <Ionicons name="location-outline" size={20} color={colors.muted} />
          <Text style={styles.locationText}>{t("note.addLocation")}</Text>
        </Pressable>
      </View>
    </View>
  );
}
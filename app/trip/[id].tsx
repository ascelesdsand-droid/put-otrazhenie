/**
 * trip/[id].tsx - квадратные скобки это переменная
 * Экран одной поездки: шапка, вкладки, лента, нижние действия.
 */
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Image, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../../src/i18n";
import { NoteRepository } from "../../src/repositories/NoteRepository";
import { PhotoRepository } from "../../src/repositories/PhotoRepository";
import { TripRepository } from "../../src/repositories/TripRepository";
import { colors } from "../../src/styles/colors";
import { tripStyles as styles } from "../../src/styles/trip";
import { FeedItem } from "../../src/types";
import { formatLocalDate } from "../../src/utils/date";

type TabKey = "days" | "locations" | "all";

export default function TripScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [tab, setTab] = useState<TabKey>("all");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [tripTitle, setTripTitle] = useState("");
  const title = tripTitle;
  const [dbNotes, setDbNotes] = useState<FeedItem[]>([]); //состояние для заметок из бдд
  const [dbPhotos, setDbPhotos] = useState<FeedItem[]>([]);

  const [selectedNote, setSelectedNote] = useState<FeedItem | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<FeedItem | null>(null);
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());

  useFocusEffect(
    useCallback(() => {
      if (id) {
        setDbNotes(NoteRepository.getByTripId(id));
        setDbPhotos(PhotoRepository.getByTripId(id));

        const trip = TripRepository.getById(id);
        if (trip) setTripTitle(trip.title);
      }
    }, [id]),
  );

  // 1. Объединяем и сортируем (сначала новые)
  let allFeedItems = [...dbNotes, ...dbPhotos].sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  // 2. Применяем фильтрацию/сортировку в зависимости от выбранного таба
  if (tab === "locations") {
    // Сортируем по локации (сначала те, у кого локация есть)
    allFeedItems = [...allFeedItems].sort((a, b) => {
      const locA = a.location || "ЯЯЯ"; // Чтобы пустые были в конце
      const locB = b.location || "ЯЯЯ";
      return locA.localeCompare(locB);
    });
  } else if (tab === "days") {
    // Для "По дням" мы просто оставляем сортировку по дате (она уже есть)
    // В будущем здесь можно добавить группировку с заголовками
  }

  console.log("Заметок из БД:", dbNotes.length, "Фото из БД:", dbPhotos.length);
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Шапка */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>

        <Text style={styles.headerTitle} numberOfLines={1}>
          {title}
        </Text>

        <View style={styles.headerRight}>
          <Pressable onPress={() => console.log("search in trip")}>
            <Ionicons name="search" size={22} color={colors.text} />
          </Pressable>
          <Pressable onPress={() => setIsMenuOpen(true)}>
            <Ionicons name="ellipsis-vertical" size={20} color={colors.text} />
          </Pressable>
        </View>
      </View>

      {/* Вкладки */}
      <View style={styles.tabs}>
        {(
          [
            ["days", t("trip.byDays")],
            ["locations", t("trip.byLocations")],
            ["all", t("trip.all")],
          ] as const
        ).map(([key, label]) => (
          <Pressable
            key={key}
            onPress={() => setTab(key)}
            style={[styles.tab, tab === key && styles.tabActive]}
          >
            <Text style={[styles.tabText, tab === key && styles.tabTextActive]}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Лента */}
      <FlatList
        data={allFeedItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>{t("trip.empty")}</Text>
          </View>
        }
        renderItem={({ item }) => {
          if (item.type === "note") {
            const isExpanded = expandedNotes.has(item.id);
            const isLong = (item.text?.length || 0) > 120; // порог, можно поменять

            const toggleExpand = () => {
              if (!isLong) return;

              setExpandedNotes((prev) => {
                const next = new Set(prev);
                if (next.has(item.id)) {
                  next.delete(item.id);
                } else {
                  next.add(item.id);
                }
                return next;
              });
            };

            return (
              <Pressable
                onPress={toggleExpand}
                onLongPress={() => setSelectedNote(item)}
                delayLongPress={500}
              >
                <View style={styles.noteCard}>
                  <Text
                    style={styles.noteText}
                    numberOfLines={isExpanded ? undefined : 3}
                  >
                    {item.text}
                  </Text>

                  {isLong && (
                    <Text style={styles.expandText}>
                      {isExpanded ? t("note.collapse") : t("note.more")}
                    </Text>
                  )}

                  <Text style={styles.meta}>
                    {formatLocalDate(item.date)}
                    {item.location ? ` · ${item.location}` : ""}
                  </Text>
                </View>
              </Pressable>
            );
          }

          return (
            <Pressable
              onLongPress={() => setSelectedPhoto(item)}
              delayLongPress={500}
            >
              <View style={styles.photoCard}>
                {item.uri ? (
                  <Image source={{ uri: item.uri }} style={styles.photo} />
                ) : (
                  <View style={styles.photoPlaceholder}>
                    <Text style={styles.meta}>{t("home.noPhoto")}</Text>
                  </View>
                )}
                {/* ВОТ ЗДЕСЬ ВЫВОДИМ ПОДПИСЬ */}
                {item.caption && (
                  <Text
                    style={[
                      styles.noteText,
                      { paddingHorizontal: 10, paddingTop: 8 },
                    ]}
                  >
                    {item.caption}
                  </Text>
                )}
                <Text style={[styles.meta, { padding: 10 }]}>
                  {formatLocalDate(item.date)}
                  {item.location ? ` · ${item.location}` : ""}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />

      {/* Низ */}
      <View
        style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}
      >
        <Pressable
          style={styles.tabItem}
          onPress ={() => router.push(`/auth`)}
          //onPress={() => router.push(`/camera?tripId=${id}`)}
        >
          <Ionicons name="camera-outline" size={22} color={colors.muted} />
          <Text style={styles.tabIconText}>{t("trip.takePhoto")}</Text>
        </Pressable>

        <Pressable
          style={styles.tabItem}
          onPress={() => router.push(`/note?tripId=${id}`)}
        >
          <Ionicons name="create-outline" size={22} color={colors.muted} />
          <Text style={styles.tabIconText}>{t("trip.addNote")}</Text>
        </Pressable>

        <Pressable style={styles.tabItem} onPress={() => console.log("share")}>
          <Ionicons name="share-outline" size={22} color={colors.muted} />
          <Text style={styles.tabIconText}>{t("trip.share")}</Text>
        </Pressable>
      </View>
      {isMenuOpen && (
        <Pressable
          style={styles.menuOverlay}
          onPress={() => setIsMenuOpen(false)}
        >
          <Pressable style={styles.menuSheet} onPress={() => {}}>
            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setIsMenuOpen(false);
                router.push(`/trip-form?id=${id}`);
              }}
            >
              <Text style={styles.menuItemText}>{t("trip.menuEdit")}</Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setIsMenuOpen(false);
                router.push("/export");
              }}
            >
              <Text style={styles.menuItemText}>{t("trip.menuShare")}</Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                TripRepository.softDelete(id);
                setIsMenuOpen(false);
                router.back();
              }}
            >
              <Text style={[styles.menuItemText, styles.menuDanger]}>
                {t("trip.menuDelete")}
              </Text>
            </Pressable>

            <Pressable
              style={[styles.menuItem, styles.menuCancel]}
              onPress={() => setIsMenuOpen(false)}
            >
              <Text style={styles.menuItemText}>{t("trip.menuCancel")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      )}

      {/* Меню действий с заметкой (Bottom Sheet) */}
      {selectedNote && (
        <Pressable
          style={styles.menuOverlay}
          onPress={() => setSelectedNote(null)}
        >
          <Pressable style={styles.menuSheet} onPress={() => {}}>
            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setSelectedNote(null);
                router.push(`/note?tripId=${id}&noteId=${selectedNote.id}`);
              }}
            >
              <Text style={styles.menuItemText}>{t("note.menuEdit")}</Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                NoteRepository.softDelete(selectedNote.id);
                setSelectedNote(null);
                // Обновляем ленту после удаления
                if (id) setDbNotes(NoteRepository.getByTripId(id));
              }}
            >
              <Text style={[styles.menuItemText, styles.menuDanger]}>
                {t("note.menuDelete")}
              </Text>
            </Pressable>

            <Pressable
              style={[styles.menuItem, styles.menuCancel]}
              onPress={() => setSelectedNote(null)}
            >
              <Text style={styles.menuItemText}>{t("note.menuCancel")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      )}

      {/* Меню действий с фото (Bottom Sheet) */}
      {selectedPhoto && (
        <Pressable
          style={styles.menuOverlay}
          onPress={() => setSelectedPhoto(null)}
        >
          <Pressable style={styles.menuSheet} onPress={() => {}}>
            <Pressable
              style={styles.menuItem}
              onPress={() => {
                // TODO: Переход на экран просмотра или удаления фото
                console.log("Действие с фото:", selectedPhoto.id);
                setSelectedPhoto(null);
              }}
            >
              <Text style={styles.menuItemText}>Действие с фото</Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                PhotoRepository.softDelete(selectedPhoto.id);
                setSelectedPhoto(null);
                // Обновляем ленту после удаления
                if (id) setDbPhotos(PhotoRepository.getByTripId(id));
              }}
            >
              <Text style={[styles.menuItemText, styles.menuDanger]}>
                Удалить фото
              </Text>
            </Pressable>

            <Pressable
              style={[styles.menuItem, styles.menuCancel]}
              onPress={() => setSelectedPhoto(null)}
            >
              <Text style={styles.menuItemText}>{t("note.menuCancel")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      )}
    </View>
  );
}

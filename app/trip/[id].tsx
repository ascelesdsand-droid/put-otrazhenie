/**
 * trip/[id].tsx - квадратные скобки это переменная
 * Экран одной поездки: шапка, вкладки, лента, нижние действия.
 */
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import { useCallback, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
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
  const [dbNotes, setDbNotes] = useState<FeedItem[]>([]);
  const [dbPhotos, setDbPhotos] = useState<FeedItem[]>([]);

  const [selectedNote, setSelectedNote] = useState<FeedItem | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<FeedItem | null>(null);
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [isDescExpanded, setIsDescExpanded] = useState(false);

  const [tripDescription, setTripDescription] = useState("");
  useFocusEffect(
    useCallback(() => {
      if (id) {
        setDbNotes(NoteRepository.getByTripId(id));
        setDbPhotos(PhotoRepository.getByTripId(id));
        const trip = TripRepository.getById(id);
        if (trip)
          (setTripTitle(trip.title),
            setTripDescription(trip.description || ""));
      }
    }, [id]),
  );

  // 1. Объединяем и сортируем (сначала новые)
  let allFeedItems = [...dbNotes, ...dbPhotos].sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  // 2. Применяем поиск
  const filteredFeedItems = allFeedItems.filter((item) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    if (item.type === "note") {
      return (
        item.text?.toLowerCase().includes(query) ||
        item.location?.toLowerCase().includes(query)
      );
    }
    if (item.type === "photo") {
      return (
        item.caption?.toLowerCase().includes(query) ||
        item.location?.toLowerCase().includes(query)
      );
    }
    return false;
  });

  // 3. Группировка для табов
  const getGroupedData = () => {
    if (tab === "all") {
      return filteredFeedItems.map((item) => ({ type: "item", data: item }));
    }

    const groups: Record<string, FeedItem[]> = {};
    filteredFeedItems.forEach((item) => {
      let key = "";
      if (tab === "days") {
        key = formatLocalDate(item.date);
      } else if (tab === "locations") {
        key = item.location || t("trip.noLocation");
      }
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });

    const result: any[] = [];
    Object.keys(groups).forEach((key) => {
      result.push({ type: "header", title: key });
      groups[key].forEach((item) => {
        result.push({ type: "item", data: item });
      });
    });
    return result;
  };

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
          <Pressable onPress={() => setIsSearchOpen(!isSearchOpen)}>
            <Ionicons name="search" size={22} color={colors.text} />
          </Pressable>
          <Pressable onPress={() => setIsMenuOpen(true)}>
            <Ionicons name="ellipsis-vertical" size={20} color={colors.text} />
          </Pressable>
        </View>
      </View>

      {/* Поиск */}
      {isSearchOpen && (
        <>
          <Pressable
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 1,
            }}
            onPress={() => {
              setIsSearchOpen(false);
              setSearchQuery("");
            }}
          />
          <View style={{ paddingHorizontal: 16, paddingBottom: 10, zIndex: 2 }}>
            <TextInput
              style={{
                backgroundColor: colors.card,
                borderRadius: 10,
                padding: 10,
                fontSize: 16,
                color: colors.text,
                borderWidth: 1,
                borderColor: colors.border,
              }}
              placeholder={t("trip.searchPlaceholder")}
              placeholderTextColor={colors.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
          </View>
        </>
      )}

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
      {/* Описание поездки */}
      {tripDescription ? (
        <Pressable
          onPress={() => setIsDescExpanded(!isDescExpanded)}
          style={{ paddingHorizontal: 16, paddingBottom: 10 }}
        >
          <Text
            style={{ fontSize: 14, color: colors.muted, fontStyle: "italic" }}
            numberOfLines={isDescExpanded ? undefined : 2} // <-- Обрезаем до 2 строк, если не раскрыто
          >
            {tripDescription}
          </Text>
          {tripDescription.length > 100 && ( // <-- Показываем "Ещё", только если текст длинный
            <Text style={{ color: colors.accent, fontSize: 12, marginTop: 4 }}>
              {isDescExpanded ? t("note.collapse") : t("note.more")}
            </Text>
          )}
        </Pressable>
      ) : null}

      {/* Лента */}
      <FlatList
        data={getGroupedData()}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>{t("trip.empty")}</Text>
          </View>
        }
        renderItem={({ item }) => {
          if (item.type === "header") {
            return (
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: colors.text,
                  marginTop: 16,
                  marginBottom: 8,
                }}
              >
                {item.title}
              </Text>
            );
          }

          const feedItem: FeedItem = item.data;

          if (feedItem.type === "note") {
            const isExpanded = expandedNotes.has(feedItem.id);
            const isLong = (feedItem.text?.length || 0) > 120;

            const toggleExpand = () => {
              if (!isLong) return;
              setExpandedNotes((prev) => {
                const next = new Set(prev);
                if (next.has(feedItem.id)) {
                  next.delete(feedItem.id);
                } else {
                  next.add(feedItem.id);
                }
                return next;
              });
            };

            return (
              <Pressable
                onPress={toggleExpand}
                onLongPress={() => setSelectedNote(feedItem)}
                delayLongPress={500}
              >
                <View style={styles.noteCard}>
                  <Text
                    style={styles.noteText}
                    numberOfLines={isExpanded ? undefined : 3}
                  >
                    {feedItem.text}
                  </Text>
                  {isLong && (
                    <Text style={styles.expandText}>
                      {isExpanded ? t("note.collapse") : t("note.more")}
                    </Text>
                  )}
                  <Text style={styles.meta}>
                    {formatLocalDate(feedItem.date)}
                    {feedItem.location ? ` · ${feedItem.location}` : ""}
                  </Text>
                </View>
              </Pressable>
            );
          }

          return (
            <Pressable
              onLongPress={() => setSelectedPhoto(feedItem)}
              delayLongPress={500}
            >
              <View style={styles.photoCard}>
                {feedItem.uri ? (
                  <Image source={{ uri: feedItem.uri }} style={styles.photo} />
                ) : (
                  <View style={styles.photoPlaceholder}>
                    <Text style={styles.meta}>{t("home.noPhoto")}</Text>
                  </View>
                )}
                {feedItem.caption && (
                  <Text
                    style={[
                      styles.noteText,
                      { paddingHorizontal: 10, paddingTop: 8 },
                    ]}
                  >
                    {feedItem.caption}
                  </Text>
                )}
                <Text style={[styles.meta, { padding: 10 }]}>
                  {formatLocalDate(feedItem.date)}
                  {feedItem.location ? ` · ${feedItem.location}` : ""}
                  {feedItem.latitude && feedItem.longitude
                    ? ` · ${feedItem.latitude.toFixed(4)}, ${feedItem.longitude.toFixed(4)}`
                    : ""}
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
          onPress={() => router.push(`/camera?tripId=${id}`)}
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
        <Pressable
          style={styles.tabItem}
          onPress={() => router.push(`/export?tripId=${id}`)}
        >
          <Ionicons name="share-outline" size={22} color={colors.muted} />
          <Text style={styles.tabIconText}>{t("trip.share")}</Text>
        </Pressable>
      </View>

      {/* Меню поездки (три точки) */}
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
                router.push(`/export?tripId=${id}`);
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

      {/* Меню заметки */}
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

      {/* Меню фото */}
      {selectedPhoto && (
        <Pressable
          style={styles.menuOverlay}
          onPress={() => setSelectedPhoto(null)}
        >
          <Pressable style={styles.menuSheet} onPress={() => {}}>
            <Pressable
              style={styles.menuItem}
              onPress={async () => {
                if ("uri" in selectedPhoto && selectedPhoto.uri) {
                  try {
                    await Sharing.shareAsync(selectedPhoto.uri);
                  } catch (e) {
                    console.log("Ошибка:", e);
                  }
                }
                setSelectedPhoto(null);
              }}
            >
              <Text style={styles.menuItemText}>
                {t("trip.menuSharePhoto")}
              </Text>
            </Pressable>
            <Pressable
              style={styles.menuItem}
              onPress={() => {
                PhotoRepository.softDelete(selectedPhoto.id);
                setSelectedPhoto(null);
                if (id) setDbPhotos(PhotoRepository.getByTripId(id));
              }}
            >
              <Text style={[styles.menuItemText, styles.menuDanger]}>
                {t("trip.menuDeletePhoto")}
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

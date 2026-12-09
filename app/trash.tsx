/**
 * trash.tsx
 * Экран корзины: поездки, заметки, фото.
 */
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { NoteRepository } from "../src/repositories/NoteRepository";
import { PhotoRepository } from "../src/repositories/PhotoRepository";
import { TripRepository } from "../src/repositories/TripRepository";
import { colors } from "../src/styles/colors";
import { trashStyles as styles } from "../src/styles/trash";
import { formatLocalDate } from "../src/utils/date";

type TabKey = "trips" | "notes" | "photos";

export default function TrashScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabKey>("trips");
  const [trips, setTrips] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [photos, setPhotos] = useState<any[]>([]);
  const [isTripPickerOpen, setIsTripPickerOpen] = useState(false);
  const [itemToRestore, setItemToRestore] = useState<{
    type: string;
    id: string;
  } | null>(null);
  const [availableTrips, setAvailableTrips] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      setTrips(TripRepository.getDeleted());
      setNotes(NoteRepository.getDeleted());
      setPhotos(PhotoRepository.getDeleted());
    }, []),
  );

  const handleHardDelete = (type: string, id: string) => {
    Alert.alert(t("trash.title"), t("trash.confirmHardDelete"), [
      { text: t("profile.cancel"), style: "cancel" },
      {
        text: t("trash.deleteForever"),
        style: "destructive",
        onPress: () => {
          if (type === "trip") TripRepository.hardDelete(id);
          if (type === "note") NoteRepository.hardDelete(id);
          if (type === "photo") PhotoRepository.hardDelete(id);
          // Обновляем списки
          setTrips(TripRepository.getDeleted());
          setNotes(NoteRepository.getDeleted());
          setPhotos(PhotoRepository.getDeleted());
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: any }) => {
    if (tab === "trips") {
      return (
        <View style={styles.card}>
          <Text style={styles.itemTitle}>{item.title}</Text>
          <Text style={styles.itemMeta}>
            {t("trash.deletedAt")} {formatLocalDate(item.deletedAt)}
          </Text>
          <View style={styles.actionsRow}>
            <Pressable
              style={styles.btnRestore}
              onPress={() => {
                TripRepository.restore(item.id);
                setTrips(TripRepository.getDeleted());
              }}
            >
              <Text style={styles.btnRestoreText}>{t("trash.restore")}</Text>
            </Pressable>
            <Pressable
              style={styles.btnDelete}
              onPress={() => handleHardDelete("trip", item.id)}
            >
              <Text style={styles.btnDeleteText}>
                {t("trash.deleteForever")}
              </Text>
            </Pressable>
          </View>
        </View>
      );
    }

    if (tab === "notes") {
      return (
        <View style={styles.card}>
          <Text style={styles.itemTitle} numberOfLines={2}>
            {item.text}
          </Text>
          <Text style={styles.itemMeta}>
            {t("trash.deletedAt")} {formatLocalDate(item.deletedAt)}
          </Text>
          <View style={styles.actionsRow}>
            <Pressable
              style={styles.btnRestore}
              onPress={() => {
                // Для заметок открываем выбор поездки
                setAvailableTrips(TripRepository.getAll());
                setItemToRestore({ type: "note", id: item.id });
                setIsTripPickerOpen(true);
              }}
            >
              <Text style={styles.btnRestoreText}>{t("trash.restore")}</Text>
            </Pressable>
            <Pressable
              style={styles.btnDelete}
              onPress={() => handleHardDelete("note", item.id)}
            >
              <Text style={styles.btnDeleteText}>
                {t("trash.deleteForever")}
              </Text>
            </Pressable>
          </View>
        </View>
      );
    }

    // Фото
    return (
      <View style={styles.card}>
        {item.uri && (
          <Image
            source={{ uri: item.uri }}
            style={{
              width: "100%",
              height: 150,
              borderRadius: 8,
              marginBottom: 10,
            }}
          />
        )}
        <Text style={styles.itemMeta}>
          {t("trash.deletedAt")} {formatLocalDate(item.deletedAt)}
        </Text>
        <View style={styles.actionsRow}>
          <Pressable
            style={styles.btnRestore}
            onPress={() => {
              setAvailableTrips(TripRepository.getAll());
              setItemToRestore({ type: "photo", id: item.id });
              setIsTripPickerOpen(true);
            }}
          >
            <Text style={styles.btnRestoreText}>{t("trash.restore")}</Text>
          </Pressable>
          <Pressable
            style={styles.btnDelete}
            onPress={() => handleHardDelete("photo", item.id)}
          >
            <Text style={styles.btnDeleteText}>{t("trash.deleteForever")}</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const getData = () => {
    if (tab === "trips") return trips;
    if (tab === "notes") return notes;
    return photos;
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{t("trash.title")}</Text>
      </View>

      {/* Вкладки */}
      <View style={styles.tabs}>
        {(
          [
            ["trips", t("trash.tripsTab")],
            ["notes", t("trash.notesTab")],
            ["photos", t("trash.photosTab")],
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

      {/* Список */}
      {getData().length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t("trash.empty")}</Text>
        </View>
      ) : (
        <FlatList
          data={getData()}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={renderItem}
        />
      )}
      {/* Меню выбора поездки для восстановления */}
      {isTripPickerOpen && itemToRestore && (
        <Pressable
          style={styles.menuOverlay}
          onPress={() => setIsTripPickerOpen(false)}
        >
          <Pressable style={styles.menuSheet} onPress={() => {}}>
            <Text
              style={{
                textAlign: "center",
                padding: 10,
                fontSize: 18,
                fontWeight: "bold",
                color: colors.text,
              }}
            >
              {t("trash.selectTripForRestore")}
            </Text>

            <ScrollView style={{ maxHeight: 300 }}>
              {/* Если это фото — можно восстановить без поездки */}
              {itemToRestore.type === "photo" && (
                <Pressable
                  style={styles.menuItem}
                  onPress={() => {
                    PhotoRepository.restore(itemToRestore.id, null); // null = без поездки
                    setPhotos(PhotoRepository.getDeleted());
                    setIsTripPickerOpen(false);
                  }}
                >
                  <Text style={styles.menuItemText}>
                    {t("trash.restoreWithoutTrip")}
                  </Text>
                </Pressable>
              )}

              {/* Список поездок */}
              {availableTrips.map((trip) => (
                <Pressable
                  key={trip.id}
                  style={styles.menuItem}
                  onPress={() => {
                    if (itemToRestore.type === "note") {
                      NoteRepository.restore(itemToRestore.id, trip.id);
                      setNotes(NoteRepository.getDeleted());
                    } else {
                      PhotoRepository.restore(itemToRestore.id, trip.id);
                      setPhotos(PhotoRepository.getDeleted());
                    }
                    setIsTripPickerOpen(false);
                  }}
                >
                  <Text style={styles.menuItemText}>{trip.title}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Pressable
              style={[styles.menuItem, styles.menuCancel]}
              onPress={() => setIsTripPickerOpen(false)}
            >
              <Text style={styles.menuItemText}>{t("profile.cancel")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      )}
    </View>
  );
}

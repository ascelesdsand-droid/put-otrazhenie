/**
 * Главный экран «Мои поездки».
 * Показывает список поездок, пустое состояние,
 * шапку и нижнюю панель навигации.
 */
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BurgerMenu } from "../src/components/BurgerMenu";
import { TripCard } from "../src/components/TripCard";
import { t } from "../src/i18n";
import { TripRepository } from "../src/repositories/TripRepository";
import { colors } from "../src/styles/colors";
import { homeStyles as styles } from "../src/styles/home";
import { Trip } from "../src/types";

export default function HomeScreen() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [menuTripId, setMenuTripId] = useState<string | null>(null);
  const [isBurgerOpen, setIsBurgerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const filteredTrips = trips.filter((trip) =>
    trip.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  useFocusEffect(
    useCallback(() => {
      const loadedTrips = TripRepository.getAll();
      console.log("Загружено поездок из БД:", loadedTrips.length);
      setTrips(loadedTrips);
    }, []),
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Шапка */}
      <View style={styles.header}>
        <Pressable onPress={() => setIsBurgerOpen(true)}>
          <Ionicons name="menu" size={24} color={colors.text} />
        </Pressable>

        <Text style={styles.headerTitle}>{t("home.title")}</Text>

        <Pressable onPress={() => setIsSearchOpen(!isSearchOpen)}>
          <Ionicons name="search" size={22} color={colors.text} />
        </Pressable>
      </View>

      {/* Поле поиска с подложкой для закрытия */}
      {isSearchOpen && (
        <>
          {/* Невидимая подложка на весь экран */}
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
              setSearchQuery(""); // Очищаем поиск при закрытии
            }}
          />

          {/* Само поле поиска */}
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
              placeholder={t("home.searchPlaceholder")}
              placeholderTextColor={colors.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
          </View>
        </>
      )}

      {/* Список поездок */}
      {trips.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🧳</Text>
          <Text style={styles.emptyTitle}>{t("home.emptyTitle")}</Text>
          <Pressable
            style={styles.emptyBtn}
            onPress={() => router.push("/trip-form")}
          >
            <Text style={styles.emptyBtnText}>{t("home.emptyButton")}</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          style={{ flex: 1 }}
          data={filteredTrips}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={true}
          renderItem={({ item }) => (
            <TripCard
              trip={item}
              onPress={() => router.push(`/trip/${item.id}`)}
              onLongPress={() => setMenuTripId(item.id)}
            />
          )}
        />
      )}

      {/* Нижняя панель */}
      <View
        style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}
      >
        <Pressable
          style={styles.tabItem}
          onPress={() => router.push("/gallery")}
        >
          <Ionicons name="image-outline" size={22} color={colors.muted} />
          <Text style={styles.tabText}>{t("home.gallery")}</Text>
        </Pressable>

        <Pressable
          style={styles.cameraBtn}
          onPress={() => router.push("/camera")}
        >
          <Ionicons name="camera" size={24} color={colors.white} />
        </Pressable>

        <Pressable
          style={styles.tabItem}
          onPress={() => router.push("/trip-form")}
        >
          <Ionicons name="add" size={24} color={colors.muted} />
          <Text style={styles.tabText}>{t("home.trip")}</Text>
        </Pressable>
      </View>
      {menuTripId !== null && (
        <Pressable
          style={styles.menuOverlay}
          onPress={() => setMenuTripId(null)}
        >
          <Pressable style={styles.menuSheet} onPress={() => {}}>
            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setMenuTripId(null);
                router.push(`/trip-form?id=${menuTripId}`); //переход на форму
              }}
            >
              <Text style={styles.menuItemText}>{t("home.menuEdit")}</Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                TripRepository.softDelete(menuTripId);
                setMenuTripId(null);
                // Обновляем список сразу после удаления
                setTrips(TripRepository.getAll());
              }}
            >
              <Text style={[styles.menuItemText, styles.menuDanger]}>
                {t("home.menuDelete")}
              </Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setMenuTripId(null);
                router.push(`/export?tripId=${menuTripId}`);
              }}
            >
              <Text style={styles.menuItemText}>{t("home.menuShare")}</Text>
            </Pressable>

            <Pressable
              style={[styles.menuItem, styles.menuCancel]}
              onPress={() => setMenuTripId(null)}
            >
              <Text style={styles.menuItemText}>{t("home.menuCancel")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      )}
      <BurgerMenu
        isOpen={isBurgerOpen}
        onClose={() => setIsBurgerOpen(false)}
      />
    </View>
  );
}

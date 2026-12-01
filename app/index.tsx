/**
 * Главный экран «Мои поездки».
 * Показывает список поездок, пустое состояние,
 * шапку и нижнюю панель навигации.
 */
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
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

        <Pressable onPress={() => console.log("search")}>
          <Ionicons name="search" size={22} color={colors.text} />
        </Pressable>
      </View>

      {/* Список поездок */}
      {trips.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🧳</Text>
          <Text style={styles.emptyTitle}>{t("home.empty.title")}</Text>
          <Pressable style={styles.emptyBtn}>
            <Text style={styles.emptyBtnText}>{t("home.emptyButton")}</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          style={{ flex: 1 }}
          data={trips}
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
                console.log("share", menuTripId);
                setMenuTripId(null);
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

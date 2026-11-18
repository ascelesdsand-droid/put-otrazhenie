/**
 * Главный экран «Мои поездки».
 * Показывает список поездок, пустое состояние,
 * шапку и нижнюю панель навигации.
 */
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BurgerMenu } from "../src/components/BurgerMenu";
import { TripCard } from "../src/components/TripCard";
import { t } from "../src/i18n";
import { colors } from "../src/styles/colors";
import { homeStyles as styles } from "../src/styles/home";
import { Trip } from "../src/types";

const MOCK_TRIPS: Trip[] = [
  {
    id: "1",
    title: "Карелия, июнь 2026",
    startDate: "2026-06-10",
    endDate: "2026-06-15",
    status: "planned",
  },
  {
    id: "2",
    title: "Магадан, выходные",
    startDate: "2026-11-01",
    endDate: "2026-11-03",
    status: "active",
  },
  {
    id: "3",
    title: "Байкал 2025",
    startDate: "2025-08-01",
    endDate: "2025-08-12",
    status: "completed",
  },
  {
    id: "4",
    title: "СПб, май 2026",
    startDate: "2026-05-01",
    endDate: "2026-05-05",
    status: "planned",
  },
  {
    id: "5",
    title: "Алтай 2024",
    startDate: "2024-07-10",
    endDate: "2024-07-20",
    status: "completed",
  },
  {
    id: "6",
    title: "Bylbz 2024",
    startDate: "2024-08-11",
    endDate: "2024-08-20",
    status: "completed",
  },
];

export default function HomeScreen() {
  const [trips] = useState<Trip[]>(MOCK_TRIPS);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [menuTripId, setMenuTripId] = useState<string | null>(null);
  const [isBurgerOpen, setIsBurgerOpen] = useState(false);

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
                console.log("delete", menuTripId);
                setMenuTripId(null);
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

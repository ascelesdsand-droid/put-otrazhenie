/**
 * trip/[id].tsx - квадратные скобки это переменная
 * Экран одной поездки: шапка, вкладки, лента, нижние действия.
 */
import { useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { t } from "../../src/i18n";
import { colors } from "../../src/styles/colors";
import { tripStyles as styles } from "../../src/styles/trip";
import { FeedItem } from "../../src/types";

type TabKey = "days" | "locations" | "all";

const MOCK_FEED: FeedItem[] = [
  {
    id: "n1",
    type: "note",
    text: "Сегодня прошли 15 км по лесу. Вид потрясающий!",
    date: "2026-06-11",
    location: "Карелия",
  },
  {
    id: "p1",
    type: "photo",
    date: "2026-06-11",
    location: "Ладожское озеро",
    caption: "Вечер у воды",
  },
];

export default function TripScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [tab, setTab] = useState<TabKey>("all");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const title = id === "1" ? "Карелия, июнь 2026" : "Поездка";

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
        data={MOCK_FEED}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>{t("trip.empty")}</Text>
          </View>
        }
        renderItem={({ item }) => {
          if (item.type === "note") {
            return (
              <View style={styles.noteCard}>
                <Text style={styles.noteText}>{item.text}</Text>
                <Text style={styles.meta}>
                  {item.date}
                  {item.location ? ` · ${item.location}` : ""}
                </Text>
              </View>
            );
          }

          return (
            <View style={styles.photoCard}>
              <View style={styles.photoPlaceholder}>
                <Text style={styles.meta}>{t("home.noPhoto")}</Text>
              </View>
              <Text style={[styles.meta, { padding: 10 }]}>
                {item.date}
                {item.location ? ` · ${item.location}` : ""}
              </Text>
            </View>
          );
        }}
      />

      {/* Низ */}
      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <Pressable style={styles.tabItem} onPress={() => console.log("photo")}>
          <Ionicons name="camera-outline" size={22} color={colors.muted} />
          <Text style={styles.tabIconText}>{t("trip.takePhoto")}</Text>
        </Pressable>

        <Pressable style={styles.tabItem} onPress={() => router.push(`/note`)}>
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
                console.log("edit trip", id);
                setIsMenuOpen(false);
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
                console.log("delete trip", id);
                setIsMenuOpen(false);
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
    </View>
  );
}
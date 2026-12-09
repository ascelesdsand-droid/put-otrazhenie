/**
 * Карточка одной поездки.
 * Показывает обложку, название, даты и цвет статуса.
 * Обычное нажатие открывает поездку.
 * Долгое нажатие открывает меню действий.
 */
import { Image, Pressable, Text, View } from "react-native";
import { t } from "../i18n";
import { colors } from "../styles/colors";
import { tripCardStyles as styles } from "../styles/tripCard";
import { Trip } from "../types";

type Props = {
  trip: Trip;
  onPress: () => void;
  onLongPress: () => void;
};

export function TripCard({ trip, onPress, onLongPress }: Props) {
  const getStatusColor = () => {
    const today = new Date().toISOString().split("T")[0];
    if (trip.endDate < today) return colors.completed; // Красный (завершена)
    if (trip.startDate <= today && trip.endDate >= today) return colors.active; // Зеленый (активна)
    return colors.planned; // Желтый (запланирована)
  };
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={[styles.card, { borderColor: getStatusColor() }]}
    >
      <View style={styles.coverWrap}>
        {trip.coverUri ? (
          <Image source={{ uri: trip.coverUri }} style={styles.cover} />
        ) : (
          <View style={[styles.cover, styles.coverPlaceholder]}>
            <Text style={styles.coverText}>{t("home.noPhoto")}</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {trip.title}
        </Text>
        <Text style={styles.dates}>
          {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
        </Text>
                {trip.description ? (
          <Text style={styles.description} numberOfLines={1}>
            {trip.description}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

/**
 * Карточка одной поездки.
 * Показывает обложку, название, даты и цвет статуса.
 * Обычное нажатие открывает поездку.
 * Долгое нажатие открывает меню действий.
 */
import { Image, Pressable, Text, View } from "react-native";
import { colors } from "../styles/colors";
import { tripCardStyles as styles } from "../styles/tripCard";
import { Trip } from "../types";
import { t } from "../i18n";

type Props = {
  trip: Trip;
  onPress: () => void;
  onLongPress: () => void;
};

const statusColor = {
  planned: colors.planned,
  active: colors.active,
  completed: colors.completed,
};

export function TripCard({ trip, onPress, onLongPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={[styles.card, { borderColor: statusColor[trip.status] }]}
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
      </View>
    </Pressable>
  );
}

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

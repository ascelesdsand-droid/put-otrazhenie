/**
 * Стили карточки поездки на главном экране.
 */
import { StyleSheet } from "react-native";
import { colors } from "./colors";

export const tripCardStyles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 2,
    overflow: "hidden",
    marginBottom: 12,
    height: 100, // фиксированная высота — важно
  },
  coverWrap: {
    width: "33%",
    height: "100%",
  },
  cover: {
    width: "100%",
    height: "100%",
  },
  coverPlaceholder: {
    flex: 1,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  coverText: {
    color: colors.muted,
    fontSize: 12,
  },
  info: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 6,
  },
  dates: {
    fontSize: 13,
    color: colors.muted,
  },
  description: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 4,
    fontStyle: "italic",
  },
});

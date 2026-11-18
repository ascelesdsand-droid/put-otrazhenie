//стили для экрана общей галереи приложения

import { StyleSheet } from "react-native";
import { colors } from "./colors";

export const galleryStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.border,
  },
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginLeft: 16,
    flex: 1,
  },
  grid: {
    padding: 4,
  },
  imageWrapper: {
    flex: 1,
    aspectRatio: 1, // Делает квадратные ячейки
    margin: 2,
    backgroundColor:  colors.background,
    borderRadius: 8,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: colors.muted,
  },
});
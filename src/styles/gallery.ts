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
    backgroundColor: colors.background,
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

  menuOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
    zIndex: 10,
  },
  menuSheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 24,
    paddingTop: 8,
  },
  menuItem: {
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  menuItemText: {
    fontSize: 16,
    color: colors.text,
    textAlign: "center",
  },
  menuCancel: {
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});

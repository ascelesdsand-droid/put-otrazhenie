//Стили главного экрана «Мои поездки».

import { StyleSheet } from "react-native";
import { colors } from "./colors";

export const homeStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  headerIcon: {
    fontSize: 22,
    color: colors.text,
    width: 32,
    textAlign: "center",
  },
  list: {
    padding: 16,
    paddingBottom: 16,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    color: colors.muted,
    marginBottom: 16,
  },
  emptyBtn: {
    backgroundColor: colors.accent,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyBtnText: {
    color: colors.white,
    fontWeight: "600",
  },
  tabBar: {
    minHeight: 72,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    width: 90,
  },
  tabIcon: {
    fontSize: 18,
  },
  tabText: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  cameraBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -28,
    borderWidth: 4,
    borderColor: colors.background,
  },
  cameraIcon: {
    fontSize: 24,
  },
  menuOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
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
  menuDanger: {
    color: colors.completed,
  },
  menuCancel: {
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});

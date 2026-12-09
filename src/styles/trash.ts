/**
 * Стили для экрана корзины.
 */
import { StyleSheet } from "react-native";
import { colors } from "./colors";

export const trashStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: { padding: 8 },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginLeft: 16,
  },
  tabs: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  tabText: { fontSize: 13, color: colors.muted },
  tabTextActive: { color: colors.white, fontWeight: "600" },
  list: { padding: 16, paddingBottom: 100 },
  emptyContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { color: colors.muted, fontSize: 16 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },
  itemMeta: { fontSize: 12, color: colors.muted, marginBottom: 10 },
  actionsRow: { flexDirection: "row", gap: 10 },
  btnRestore: {
    flex: 1,
    backgroundColor: colors.active,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  btnRestoreText: { color: colors.white, fontSize: 13, fontWeight: "600" },
  btnDelete: {
    flex: 1,
    backgroundColor: colors.completed,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  btnDeleteText: { color: colors.white, fontSize: 13, fontWeight: "600" },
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

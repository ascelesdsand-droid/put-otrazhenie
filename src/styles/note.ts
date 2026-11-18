//стили для экрана создания заметки

import { StyleSheet } from "react-native";
import { colors } from "./colors";

export const noteStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  saveButton: {
    padding: 8,
  },
  saveText: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  textInput: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: colors.text,
    textAlignVertical: "top", // tекст пишется сверху
    borderWidth: 1,
    borderColor: colors.border,
  },
  locationButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    marginTop: 10,
  },
  locationText: {
    color: colors.muted,
    fontSize: 15,
    marginLeft: 8,
  },
});
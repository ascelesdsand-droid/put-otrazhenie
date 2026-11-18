//Стили для полноэкранного просмотра фотографии
import { StyleSheet } from "react-native";

export const photoViewerStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000", // Черный фон для просмотра фото
  },
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  closeBtn: {
    padding: 8,
  },
  imageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  errorText: {
    color: "#FFFFFF",
    fontSize: 16,
  },
});
//стили экрана КАМЕРА

import { StyleSheet } from "react-native";

export const cameraStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000", // Черный фон для камеры
  },
  camera: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
    paddingTop: 60, // Отступ под статус-бар
  },
  closeButton: {
    padding: 8,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
  },
  controls: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(255,255,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "#FFF",
  },
  captureInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#FFF",
  },
  galleryButton: {
    padding: 12,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 25,
  },
  geoStatusContainer: {
    position: "absolute",
    top: 100, // Чуть ниже верхних кнопок
    left: 20,
    right: 20,
    alignItems: "center",
  },
  geoStatusText: {
    color: "#FFF",
    fontSize: 14,
    textShadowColor: "rgba(0, 0, 0, 0.75)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  captionButton: {
    position: "absolute",
    bottom: 140, // Поднимаем над кнопкой съемки
    right: 20, // Смещаем вправо, как ты и просила
    backgroundColor: "rgba(0, 0, 0, 0.5)", // Полупрозрачный фон
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  captionText: {
    color: "#FFF",
    fontSize: 14,
  },
});

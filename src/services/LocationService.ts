/**
 * LocationService.ts
 * Сервис для получения геолокации.
 */
import * as Location from "expo-location";

export const LocationService = {
  // Запросить разрешение и получить текущие координаты
  getCurrentLocation: async () => {
    try {
      // 1. Проверяем, включены ли службы геолокации на устройстве
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        return { error: "off" as const };
      }

      // 2. Проверяем / запрашиваем разрешение
      let { status } = await Location.getForegroundPermissionsAsync();
      if (status !== "granted") {
        const request = await Location.requestForegroundPermissionsAsync();
        status = request.status;
      }

      if (status !== "granted") {
        return { error: "denied" as const };
      }

      // 3. Получаем координаты
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    } catch (error) {
      console.log("Ошибка получения координат:", error);
      return { error: "off" as const };
    }
  },

  // Проверить статус разрешения (без запроса)
  checkPermission: async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    return status; // "granted" | "denied" | "undetermined"
  },

  // Проверить, включены ли службы геолокации
  isServicesEnabled: async () => {
    return await Location.hasServicesEnabledAsync();
  },

  // Получить название места по координатам (обратный геокодинг)
  // Получить название места по координатам (через OpenStreetMap Nominatim)
  getAddressFromCoords: async (latitude: number, longitude: number) => {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=ru`;

      const response = await fetch(url, {
        headers: {
          // Nominatim требует указывать User-Agent (любой)
          "User-Agent": "Put-Otrazhenie-App/1.0",
        },
      });

      if (!response.ok) {
        throw new Error("Ошибка сети");
      }

      const data = await response.json();

      if (data && data.address) {
        const addr = data.address;
        // Собираем красивое название: город, улица (или регион)
        const parts = [
          addr.city,
          addr.town,
          addr.village,
          addr.road,
          addr.state,
        ].filter(Boolean);
        return parts.join(", ") || "Неизвестное место";
      }

      return "Неизвестное место";
    } catch (error) {
      console.log("Ошибка геокодинга:", error);
      return "Неизвестное место";
    }
  },
};

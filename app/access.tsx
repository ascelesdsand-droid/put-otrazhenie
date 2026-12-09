/**
 * Экран проверки разрешений (камера, гео, галерея).
 */
import { Ionicons } from "@expo/vector-icons";
import { useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { colors } from "../src/styles/colors";
import { placeholderStyles as styles } from "../src/styles/placeholder";

export default function AccessScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [locationStatus, setLocationStatus] = useState<string>("undetermined");
  const [locationPermission, setLocationPermission] = useState<any>(null);

  useEffect(() => {
    const checkPermissions = async () => {
      const locPerm = await Location.getForegroundPermissionsAsync();
      setLocationPermission(locPerm);
    };
    checkPermissions();
  }, []);

  const openSettings = () => {
    Linking.openSettings();
  };

  const renderStatus = (permission: any) => {
    if (!permission) return null;
    const renderStatus = (permission: any) => {
      if (!permission) return null;

      // Проверка на ограниченный доступ (iOS 14+)
      if (
        permission.status === "granted" &&
        permission.accessPrivileges === "limited"
      ) {
        return (
          <Text style={{ color: colors.planned, fontSize: 12 }}>
            {t("settings.statusLimited")}
          </Text>
        );
      }

      if (permission.status === "granted") {
        return (
          <Text style={{ color: colors.active, fontSize: 12 }}>
            {t("settings.statusGranted")}
          </Text>
        );
      }

      if (permission.canAskAgain) {
        return (
          <Text style={{ color: colors.planned, fontSize: 12 }}>
            {t("settings.statusAskEveryTime")}
          </Text>
        );
      }

      return (
        <Text style={{ color: colors.completed, fontSize: 12 }}>
          {t("settings.statusDeniedForever")}
        </Text>
      );
    };

    if (permission.status === "granted") {
      return (
        <Text style={{ color: colors.active, fontSize: 12 }}>
          {t("settings.statusGranted")}
        </Text>
      );
    }

    if (permission.canAskAgain) {
      return (
        <Text style={{ color: colors.planned, fontSize: 12 }}>
          {t("settings.statusAskEveryTime")}
        </Text>
      );
    }

    return (
      <Text style={{ color: colors.completed, fontSize: 12 }}>
        {t("settings.statusDeniedForever")}
      </Text>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{t("settings.access")}</Text>
      </View>

      <View style={{ padding: 16 }}>
        {/* Камера */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 16,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        >
          <Ionicons name="camera-outline" size={24} color={colors.text} />
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={{ fontSize: 16, color: colors.text }}>
              {t("settings.camera")}
            </Text>
            {renderStatus(cameraPermission)}
          </View>
          {cameraPermission?.status !== "granted" &&
            cameraPermission?.canAskAgain && (
              <Pressable onPress={requestCameraPermission}>
                <Text style={{ color: colors.accent, fontSize: 14 }}>
                  {t("settings.statusGranted")}
                </Text>
              </Pressable>
            )}
        </View>

        {/* Геолокация */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 16,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        >
          <Ionicons name="location-outline" size={24} color={colors.text} />
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={{ fontSize: 16, color: colors.text }}>
              {t("settings.location")}
            </Text>
            {renderStatus(locationPermission)}
          </View>
          {locationPermission?.status !== "granted" &&
            !locationPermission?.canAskAgain && (
              <Pressable onPress={openSettings}>
                <Text style={{ color: colors.accent, fontSize: 14 }}>
                  {t("settings.goToSettings")}
                </Text>
              </Pressable>
            )}
        </View>

        {/* Галерея (системный выбор) */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 16,
          }}
        >
          <Ionicons name="images-outline" size={24} color={colors.text} />
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={{ fontSize: 16, color: colors.text }}>
              {t("settings.gallery")}
            </Text>
            <Text style={{ color: colors.active, fontSize: 12 }}>
              {t("settings.statusSystemPicker")}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

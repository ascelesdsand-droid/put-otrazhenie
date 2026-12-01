/**
 * profile.tsx
 * Экран профиля: просмотр и редактирование.
 */
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { UserRepository } from "../src/repositories/UserRepository";
import { AuthService } from "../src/services/AuthService";
import { colors } from "../src/styles/colors";
import { profileStyles as styles } from "../src/styles/profile";

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [isEditMode, setIsEditMode] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [backupEmail, setBackupEmail] = useState("");

  // Загружаем данные при открытии
  useEffect(() => {
    const profile = UserRepository.getProfile();
    if (profile) {
      setName(profile.name);
      setEmail(profile.email);
      setBackupEmail(profile.backupEmail);
    }
  }, []);

  const handleSave = () => {
    UserRepository.updateProfile(name, backupEmail);
    setIsEditMode(false);
  };

  const handleLogout = () => {
    Alert.alert(t("profile.logoutTitle"), t("profile.logoutConfirm"), [
      { text: t("profile.cancel"), style: "cancel" },
      {
        text: t("profile.logout"),
        style: "destructive",
        onPress: () => {
          AuthService.logout();
          // TODO: Переход на экран входа (когда сделаем)
          router.back();
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Шапка */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{t("profile.title")}</Text>
        <Pressable
          onPress={isEditMode ? handleSave : () => setIsEditMode(true)}
          style={{ marginLeft: "auto", padding: 8 }}
        >
          <Text
            style={{ color: colors.accent, fontSize: 16, fontWeight: "600" }}
          >
            {isEditMode ? t("profile.save") : t("profile.edit")}
          </Text>
        </Pressable>
      </View>

      {/* Контент */}
      <View style={styles.content}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={50} color={colors.muted} />
        </View>

        {isEditMode ? (
          <>
            <TextInput
              style={[styles.input, { marginTop: 20 }]}
              value={name}
              onChangeText={setName}
              placeholder={t("profile.namePlaceholder")}
            />
            <TextInput
              style={[styles.input, { marginTop: 12 }]}
              value={backupEmail}
              onChangeText={setBackupEmail}
              placeholder={t("profile.backupEmailPlaceholder")}
              keyboardType="email-address"
            />
          </>
        ) : (
          <>
            <Text style={styles.name}>{name || "Без имени"}</Text>
            <Text style={styles.email}>{email}</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Резервная почта</Text>
              <Text style={styles.infoValue}>
                {backupEmail || "Не указана"}
              </Text>
            </View>
          </>
        )}

        {!isEditMode && (
          <Pressable style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>{t("profile.logout")}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

/**
 * Экран профиля: просмотр и редактирование.
 */
import { useAuth } from "@/contexts/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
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
  const { logout } = useAuth();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [emailError, setEmailError] = useState("");

  // Загружаем данные при открытии
  useEffect(() => {
    const profile = UserRepository.getProfile();
    if (profile) {
      setName(profile.name);
      setEmail(profile.email);
      setBackupEmail(profile.backupEmail);
      setNewEmail(profile.email);
    }
  }, []);

  const handleSave = () => {
    // Проверяем почту
    if (!newEmail.includes("@") || newEmail.length < 5) {
      setEmailError(t("profile.errorInvalidEmail"));
      return; // Не сохраняем
    }

    // Проверяем резервную почту (если она не пустая)
    if (backupEmail && (!backupEmail.includes("@") || backupEmail.length < 5)) {
      setEmailError(t("profile.errorInvalidEmail"));
      return;
    }

    // Если всё ок — сохраняем
    setEmailError("");
    UserRepository.updateProfile(name, backupEmail, newEmail);
    setEmail(newEmail);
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
          logout(); // <-- Вызываем logout из контекста
          router.replace("/auth");
        },
      },
    ]);
  };

  const handlePasswordChange = () => {
    // Проверки
    if (newPassword.length < 8) {
      setPasswordError(t("profile.errorPasswordLength"));
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError(t("profile.errorPasswordMatch"));
      return;
    }

    try {
      // Вызываем реальный сервис
      AuthService.changePassword(currentPassword, newPassword);
      
      Alert.alert(t("profile.success"), t("profile.passwordChanged"));
      setShowPasswordForm(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setPasswordError("");
    } catch (error: any) {
      // Если пароль неверный — показываем ошибку
      setPasswordError(error.message || t("profile.errorCurrentPassword"));
    }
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

      {/* Контент (теперь в ScrollView) */}
      <ScrollView contentContainerStyle={{ padding: 24, alignItems: "center" }}>


        {isEditMode ? (
          <View style={{ width: "100%" }}>
            {/* Имя */}
            <Text style={{ color: colors.muted, marginBottom: 6 }}>
              {t("profile.namePlaceholder")}
            </Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder={t("profile.namePlaceholder")}
            />

            {/* Основная почта */}
            <Text
              style={{ color: colors.muted, marginBottom: 6, marginTop: 12 }}
            >
              {t("profile.emailLabel")}
            </Text>
            <TextInput
              style={styles.input}
              value={newEmail}
              onChangeText={setNewEmail}
              placeholder={t("profile.emailLabel")}
              keyboardType="email-address"
            />
            {emailError ? (
              <Text style={{ color: "red", fontSize: 12, marginTop: 4 }}>
                {emailError}
              </Text>
            ) : null}

            {/* Резервная почта */}
            <Text
              style={{ color: colors.muted, marginBottom: 6, marginTop: 12 }}
            >
              {t("profile.backupEmailPlaceholder")}
            </Text>
            <TextInput
              style={styles.input}
              value={backupEmail}
              onChangeText={setBackupEmail}
              placeholder={t("profile.backupEmailPlaceholder")}
              keyboardType="email-address"
            />

            {/* Кнопка смены пароля */}
            <Pressable
              style={[styles.passwordBtn, { marginTop: 20 }]}
              onPress={() => setShowPasswordForm(!showPasswordForm)}
            >
              <Text style={styles.passwordBtnText}>
                {t("profile.changePassword")}
              </Text>
            </Pressable>

            {/* Поля пароля */}
            {showPasswordForm && (
              <View style={styles.passwordSection}>
                <TextInput
                  style={styles.input}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  placeholder={t("profile.currentPassword")}
                  secureTextEntry
                />
                <TextInput
                  style={styles.input}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder={t("profile.newPassword")}
                  secureTextEntry
                />
                <TextInput
                  style={styles.input}
                  value={confirmNewPassword}
                  onChangeText={setConfirmNewPassword}
                  placeholder={t("profile.confirmNewPassword")}
                  secureTextEntry
                />
                {passwordError ? (
                  <Text style={{ color: "red", marginTop: 4 }}>
                    {passwordError}
                  </Text>
                ) : null}
                <Pressable
                  style={[styles.passwordBtn, { marginTop: 12 }]}
                  onPress={handlePasswordChange}
                >
                  <Text style={styles.passwordBtnText}>
                    {t("profile.savePassword")}
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        ) : (
          <View style={{ width: "100%", alignItems: "center" }}>
            <Text style={styles.name}>{name || t("profile.noName")}</Text>
            <Text style={styles.email}>{email}</Text>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>{t("profile.emailLabel")}</Text>
              <Text style={styles.infoValue}>{email}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>
                {t("profile.backupEmailPlaceholder")}
              </Text>
              <Text style={styles.infoValue}>
                {backupEmail || t("profile.noBackupEmail")}
              </Text>
            </View>

            <Pressable style={styles.logoutBtn} onPress={handleLogout}>
              <Text style={styles.logoutText}>{t("profile.logout")}</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

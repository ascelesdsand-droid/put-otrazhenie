/**
 * auth.tsx
 * Экран входа и регистрации.
 */
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, Switch, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../src/contexts/AuthContext";
import { t } from "../src/i18n";
import { AuthService } from "../src/services/AuthService";
import { authStyles as styles } from "../src/styles/auth";
import { colors, Colors } from "../src/styles/colors";

export default function AuthScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const [errors, setErrors] = useState<{
    email?: boolean;
    password?: boolean;
    confirmPassword?: boolean;
    name?: boolean;
  }>({});

  const validate = () => {
    const newErrors: any = {};
    let isValid = true;

    if (!email.trim() || !email.includes("@")) {
      newErrors.email = true;
      isValid = false;
    }

    if (!password || password.length < 8) {
      newErrors.password = true;
      isValid = false;
      Alert.alert(t("tripForm.errorTitle"), t("auth.errorPasswordLength"));
    }

    if (!isLogin) {
      if (!name.trim()) {
        newErrors.name = true;
        isValid = false;
      }
      if (password !== confirmPassword) {
        newErrors.confirmPassword = true;
        isValid = false;
        Alert.alert(t("tripForm.errorTitle"), t("auth.errorPasswordMatch"));
      }
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      let user;
      if (isLogin) {
        user = AuthService.login(email, password);
      } else {
        user = AuthService.register(email, password, name);
      }

      login(user);

      if (rememberMe) {
        await AuthService.saveSession(user.id);
      }

      router.replace("/");
    } catch (error: any) {
      Alert.alert("Ошибка", error.message);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text style={styles.title}>
        {isLogin ? t("auth.loginTitle") : t("auth.registerTitle")}
      </Text>

      {!isLogin && (
        <TextInput
          style={[styles.input, errors.name && styles.inputError]}
          placeholder={t("auth.nameLabelStar")}
          placeholderTextColor={Colors.light.placeholder}
          value={name}
          onChangeText={setName}
        />
      )}

      <TextInput
        style={[styles.input, errors.email && styles.inputError]}
        placeholder={t("auth.emailLabelStar")}
        placeholderTextColor={Colors.light.placeholder}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={[styles.input, errors.password && styles.inputError]}
        placeholder={t("auth.passwordLabelStar")}
        placeholderTextColor={Colors.light.placeholder}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {!isLogin && (
        <TextInput
          style={[styles.input, errors.confirmPassword && styles.inputError]}
          placeholder={t("auth.confirmPasswordLabel")}
          placeholderTextColor={Colors.light.placeholder}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />
      )}
      <View
        style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}
      >
        <Switch
          value={rememberMe}
          onValueChange={setRememberMe}
          trackColor={{ false: "#767577", true: colors.accent }}
        />
        <Text style={{ marginLeft: 10, color: colors.text }}>
          {t("auth.rememberMe")}
        </Text>
      </View>

      <Pressable style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>
          {isLogin ? t("auth.loginBtn") : t("auth.registerBtn")}
        </Text>
      </Pressable>

      <Pressable
        style={styles.switchBtn}
        onPress={() => {
          setIsLogin(!isLogin);
          setErrors({});
        }}
      >
        <Text style={styles.switchText}>
          {isLogin ? t("auth.switchToRegister") : t("auth.switchToLogin")}
        </Text>
      </Pressable>
    </View>
  );
}

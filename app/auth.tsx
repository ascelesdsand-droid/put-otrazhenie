/**
 * auth.tsx
 * Экран входа и регистрации.
 */
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "../src/i18n";
import { authStyles as styles } from "../src/styles/auth";
import { Colors } from "../src/styles/colors";

export default function AuthScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  
  // Состояние для ошибок
  const [errors, setErrors] = useState<{
    email?: boolean;
    password?: boolean;
    confirmPassword?: boolean;
    name?: boolean;
  }>({});

  const validate = () => {
    const newErrors: any = {};
    let isValid = true;

    // 1. Проверка почты (простая)
    if (!email.trim() || !email.includes("@")) {
      newErrors.email = true;
      isValid = false;
    }

    // 2. Проверка пароля (минимум 8 символов)
    if (!password || password.length < 8) {
      newErrors.password = true;
      isValid = false;
      Alert.alert(t("tripForm.errorTitle"), t("auth.errorPasswordLength"));
    }

    // 3. Проверка имени и повтора пароля (только для регистрации)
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

  const handleSubmit = () => {
    if (!validate()) return;

    // TODO: Здесь будет вызов AuthService (логин или регистрация)
    console.log(isLogin ? "Вход" : "Регистрация", { email, password, name });
    
    router.replace("/");
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text style={styles.title}>
        {isLogin ? t("auth.loginTitle") : t("auth.registerTitle")}
      </Text>

      {!isLogin && (
        <>
          <TextInput
            style={[styles.input, errors.name && styles.inputError]}
            placeholder={t("auth.nameLabelStar")}
            placeholderTextColor="#999"
            value={name}
            onChangeText={setName}
          />
        </>
      )}

      <TextInput
        style={[styles.input, errors.email && styles.inputError]}
        placeholder={t("auth.emailLabelStar")}
        placeholderTextColor="#999"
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

      <Pressable style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>
          {isLogin ? t("auth.loginBtn") : t("auth.registerBtn")}
        </Text>
      </Pressable>

      <Pressable style={styles.switchBtn} onPress={() => { setIsLogin(!isLogin); setErrors({}); }}>
        <Text style={styles.switchText}>
          {isLogin ? t("auth.switchToRegister") : t("auth.switchToLogin")}
        </Text>
      </Pressable>
    </View>
  );
}
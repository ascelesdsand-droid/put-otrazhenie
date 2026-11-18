//выезжающая панель боковая с профилем и навигацией

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { t } from "../i18n";
import { burgerMenuStyles as styles } from "../styles/burgerMenu";
import { colors } from "../styles/colors";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

export function BurgerMenu({ isOpen, onClose }: Props) {
  if (!isOpen) return null; // если меню закрыто, ничего не рисуем
  const router = useRouter();

  return (
    <View style={styles.overlay}>
      {/* Затемнение, по клику на которое меню закрывается */}
      <Pressable style={{ flex: 1 }} onPress={onClose} />

      {/* Сама панель */}
      <View style={styles.menuContainer}>
        {/* Профиль */}
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color={colors.muted} />
          </View>
          <Text style={styles.userName}>{t("burger.username")}</Text>
          <Text style={styles.userEmail}>{t("burger.useremail")}</Text>
        </View>

        {/* Список пунктов */}
        <Pressable
          style={styles.menuItem}
          onPress={() => {
            onClose();
            router.push("/profile");
          }}
        >
          <Ionicons name="person-outline" size={22} color={colors.text} />
          <Text style={styles.menuItemText}>{t("burger.profile")}</Text>
        </Pressable>

        <Pressable
          style={styles.menuItem}
          onPress={() => {
            onClose();
            router.push("/trash");
          }}
        >
          <Ionicons name="trash-outline" size={22} color={colors.text} />
          <Text style={styles.menuItemText}>{t("burger.trash")}</Text>
        </Pressable>

        <Pressable
          style={styles.menuItem}
          onPress={() => {
            onClose();
            router.push("/settings");
          }}
        >
          <Ionicons name="settings-outline" size={22} color={colors.text} />
          <Text style={styles.menuItemText}>{t("burger.settings")}</Text>
        </Pressable>

        <Pressable style={styles.menuItem} onPress={() => console.log("help")}>
          <Ionicons name="help-circle-outline" size={22} color={colors.text} />
          <Text style={styles.menuItemText}>{t("burger.help")}</Text>
        </Pressable>

        <Pressable
          style={styles.menuItem}
          onPress={() => console.log("logout")}
        >
          <Ionicons name="log-out-outline" size={22} color={colors.completed} />
          <Text style={[styles.menuItemText, styles.logoutText]}>
            {t("burger.logout")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

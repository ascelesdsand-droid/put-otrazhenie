/**
 * Простой LanguageService для MVP.
 */
import {ru} from "./ru";

const currentLanguage = "ru";

const dictionaries = {
  ru,
};
/**
 * t("home.title") -> "Мои поездки"
 * Ключ пишем через точку: группа.надпись
 */
export function t(key: string): string {
    const dict = dictionaries[currentLanguage];

    const parts = key.split(".");
    let value: any = dict;
    for (const part of parts){
        value = value?.[part];
    }
    // Если ключ не найден — показываем сам ключ (удобно для отладки)
    if (typeof value !== "string") {
        return key;
    }
    return value;
}
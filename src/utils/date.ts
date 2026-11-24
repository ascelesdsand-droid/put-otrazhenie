/**
 * Утилиты для работы с датами.
 * База данных хранит время в UTC показываем в приложении местное.
 */

// Превращает UTC-строку из БД в местную дату для отображения
export const formatLocalDate = (utcString: string): string => {
  if (!utcString) return "";
  const date = new Date(utcString); // парсинг UTC
  // Возвращаем в формате ДД.ММ.ГГГГ
  return date.toLocaleDateString("ru-RU"); 
};
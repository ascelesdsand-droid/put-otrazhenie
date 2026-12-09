/**
 * Планирование локальных уведомлений.
 */
import * as Notifications from "expo-notifications";
import { t, tWithParams } from "../i18n";

// Настройка отображения уведомлений (чтобы они появлялись, когда приложение открыто)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const NotificationService = {
  // Запросить разрешение
  requestPermission: async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === "granted";
  },

  scheduleTripReminder: async (
    tripId: string,
    tripTitle: string,
    startDate: string,
  ) => {
    try {
      // Парсим дату начала (YYYY-MM-DD)
      const start = new Date(startDate);
      // Вычитаем один день (за день до начала)
      start.setDate(start.getDate() - 1);
      // Ставим время на 10:00 утра
      start.setHours(10, 0, 0, 0);

      // Если дата уже прошла — не планируем
      if (start.getTime() < Date.now()) return;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: t("notifications.tripTitle"),
          body: tWithParams("notifications.tripBody", { title: tripTitle }),
          data: { tripId },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: start,
        },
      });
      console.log("Уведомление о поездке запланировано на:", start);
    } catch (e) {}
  },
  // Напоминание о заметке (каждый вечер, если поездка активна)
  scheduleNoteReminder: async (tripId: string, tripTitle: string) => {
    try {
      // Ставим напоминание на 20:00 (8 вечера)
      const trigger = new Date();
      trigger.setHours(20, 0, 0, 0);

      // Если время уже прошло — ставим на завтра
      if (trigger.getTime() < Date.now()) {
        trigger.setDate(trigger.getDate() + 1);
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: t("notifications.noteTitle"),
          body: tWithParams("notifications.noteBody", { title: tripTitle }),
          data: { tripId },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: trigger,
        },
      });
      console.log("Напоминание о заметке запланировано на:", trigger);
    } catch (e) {
      console.log("Ошибка планирования напоминания о заметке:", e);
    }
  },

  // Напоминание об экспорте (через 3 дня после окончания поездки)
  scheduleExportReminder: async (
    tripId: string,
    tripTitle: string,
    endDate: string,
  ) => {
    try {
      const end = new Date(endDate);
      // Прибавляем 3 дня
      end.setDate(end.getDate() + 3);
      // Ставим время на 12:00
      end.setHours(12, 0, 0, 0);

      if (end.getTime() < Date.now()) return;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: t("notifications.exportTitle"),
          body: tWithParams("notifications.exportBody", { title: tripTitle }),
          data: { tripId },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: end,
        },
      });
      console.log("Напоминание об экспорте запланировано на:", end);
    } catch (e) {
      console.log("Ошибка планирования напоминания об экспорте:", e);
    }
  },
};

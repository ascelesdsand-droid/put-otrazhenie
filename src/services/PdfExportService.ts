/**
 * Генерация PDF-файла с историей поездки.
 */
import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator"; // <-- ДОБАВИЛИ
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

// Функция для сжатия и конвертации файла в Base64
const getCompressedBase64 = async (uri: string) => {
  try {
    // 1. Сжимаем фото (ширина 800px, качество 0.7)
    const manipulated = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 800 } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG },
    );

    // 2. Читаем уже сжатый файл как Base64
    const base64 = await FileSystem.readAsStringAsync(manipulated.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return `data:image/jpeg;base64,${base64}`;
  } catch (e) {
    console.log("Ошибка чтения/сжатия фото:", e);
    return null;
  }
};

export const PdfExportService = {
  generateAndShare: async (
    tripTitle: string,
    tripDates: string,
    description: string,
    coverUri: string | undefined,
    notes: any[],
    photos: any[],
  ) => {
    try {
      // 1. Формируем начало HTML
      let html = `
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
            <style>
              body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 20px; color: #3B2F2F; }
              h1 { color: #C47A4A; border-bottom: 2px solid #E5D9CF; padding-bottom: 10px; }
              .meta { color: #7A6A5F; font-size: 14px; margin-bottom: 30px; }
              .note { background: #F7F3EE; padding: 15px; border-radius: 8px; margin-bottom: 15px; border-left: 4px solid #C47A4A; }
              .note-text { font-size: 16px; line-height: 1.5; }
              .note-loc { font-size: 12px; color: #7A6A5F; margin-top: 5px; }
              
              /* ФОТО */
              .photo { 
                margin-bottom: 20px; 
                text-align: center; 
                page-break-inside: avoid; /* Запрет разрыва блока */
                break-inside: avoid; 
              }
              .photo img { 
                width: 100%; 
                max-height: 80vh; /* Ограничиваем высоту, чтобы влезало на страницу */
                object-fit: contain; /* Сохраняем пропорции */
                border-radius: 8px; 
              }
              .photo-caption { 
                font-size: 14px; 
                color: #7A6A5F; 
                margin-top: 5px; 
                page-break-before: avoid; /* Подпись не отрывается от фото */
              }
            .description {
                font-size: 16px; 
                color: #3B2F2F; 
                margin-bottom: 20px;
                font-style: italic;
              }
              .cover { margin-bottom: 20px; text-align: center; }
              .cover img { width: 100%; max-height: 300px; object-fit: contain; border-radius: 8px; }
            </style>
          </head>
          <body>
                        <h1>${tripTitle}</h1>
            <div class="meta">${tripDates}</div>
            
            <!-- Обложка -->
            ${coverUri ? `<div class="cover"><img src="${await getCompressedBase64(coverUri)}" /></div>` : ""}
            
            ${description ? `<p class="description">${description}</p>` : ""}
            <div class="meta">${tripDates}</div>
      `;

      // 2. Добавляем заметки
      notes.forEach((note) => {
        html += `
          <div class="note">
            <div class="note-text">${note.text}</div>
            ${note.location ? `<div class="note-loc">📍 ${note.location}</div>` : ""}
          </div>
        `;
      });

      // 3. Добавляем фото (сжимаем и конвертируем в Base64)
      for (const photo of photos) {
        if (photo.uri) {
          const base64Image = await getCompressedBase64(photo.uri);
          if (base64Image) {
            html += `
              <div class="photo">
                <img src="${base64Image}" />
                ${photo.caption ? `<div class="photo-caption">${photo.caption}</div>` : ""}
              </div>
            `;
          }
        }
      }

      html += `</body></html>`;

      // 4. Генерируем PDF в base64
      const { base64 } = await Print.printToFileAsync({ html, base64: true });

      // 5. Записываем base64 в файл в documentDirectory
      const fileName = `trip_${Date.now()}.pdf`;
      const newPath = FileSystem.documentDirectory + fileName;

      await FileSystem.writeAsStringAsync(newPath, base64!, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // 6. Отправляем
      if (Platform.OS === "ios") {
        await Sharing.shareAsync(newPath);
      } else {
        await Sharing.shareAsync(newPath, {
          mimeType: "application/pdf",
          dialogTitle: "Сохранить PDF",
          UTI: "com.adobe.pdf",
        });
      }
    } catch (error) {
      console.error("Ошибка генерации PDF:", error);
    }
  },
};

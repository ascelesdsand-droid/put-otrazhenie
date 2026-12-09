//общие типы данных приложения
export type TripStatus = "planned" | "active" | "completed";

export type Trip = {
  id: string;
  title: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;
  status: TripStatus;
  coverUri?: string;
  feed?: FeedItem[];
  description?: string;
};
export type FeedItem =
  | {
      id: string;
      type: "photo";
      uri?: string;
      caption?: string;
      date: string;
      location?: string;
      latitude?: number;
      longitude?: number;
    }
  | {
      id: string;
      type: "note";
      text: string;
      date: string;
      location?: string;
    };

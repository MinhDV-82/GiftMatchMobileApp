export interface EventItem {
  id: number;
  userId?: number;
  recipientId?: number | null;
  recipientNameSnapshot?: string | null;
  title: string;
  eventType?: string;
  calendarType: 'SOLAR' | 'LUNAR';
  eventDay: number;
  eventMonth: number;
  eventYear?: number | null;
  nextOccurrenceSolar?: string;
  daysLeft?: number;
  remindDaysBefore?: number[];
  isActive?: boolean;
  notes?: string | null;
}

export interface NotifItem {
  id: number;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
  category?: string;
}

export interface NotifSettings {
  channelWebPush?: boolean;
  channelEmail?: boolean;
  channelInApp?: boolean;
  remindEvent7Days?: boolean;
  remindEvent3Days?: boolean;
  remindEvent1Day?: boolean;
  remindEventSameDay?: boolean;
  remindSpecialHolidays?: boolean;
}

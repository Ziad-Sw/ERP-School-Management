export interface WeeklyActivityPoint {
  day: string;
  maleCount: number;
  femaleCount: number;
}

export interface DashboardStats {
  meetingRequests: number;
  totalStudents: number;
  earnings: {
    amount: number;
    changePercent: number;
  };
  weeklyActivity: WeeklyActivityPoint[];
  staffPerformance: {
    percent: number;
    count: number;
  };
  teacherEngagement: {
    percent: number;
    count: number;
  };
}

export type MeetingRequestStatus = 'pending' | 'accepted' | 'rejected';

export interface MeetingRequest {
  id: string;
  requesterName: string;
  requesterRole: string;
  grade: string;
  time: string;
  studentName: string;
  date: string;
  reason: string;
  status: MeetingRequestStatus;
  isNew: boolean;
}

export interface ApiEnvelope<T> {
  data: T;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  isRead: boolean;
}

export interface SendNotificationPayload {
  title: string;
  body: string;
}

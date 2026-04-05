import type {
  AppUser,
  CartItem,
  MenuItem,
  Order,
  Student,
  UserRole
} from '../../types/app';

export interface AuthSession {
  token: string;
  role: UserRole;
  user: Exclude<AppUser, null>;
}

export interface OtpRequestResult {
  message?: string;
  devOtp?: string;
}

export interface BackendSnapshot {
  dailyMenu: MenuItem[];
  orders: Order[];
  students: Student[];
  nextOrderNum?: number;
}

export interface PlaceOrderResult {
  order: Order;
  studentCredits: number;
  nextOrderNum: number;
}

export interface BackendAdapter {
  requestOtp: (email: string, role: UserRole) => Promise<OtpRequestResult>;
  verifyOtp: (
    email: string,
    role: UserRole,
    otp: string
  ) => Promise<AuthSession>;
  hydrateSession: (
    token: string
  ) => Promise<{ user: Exclude<AppUser, null>; role: UserRole } | null>;
  getSnapshot: () => Promise<BackendSnapshot>;
  placeOrder: (
    studentId: string,
    items: CartItem[]
  ) => Promise<PlaceOrderResult>;
  completeOrder: (orderId: string) => Promise<Order | null>;
  addDailyMenuItem: (item: Omit<MenuItem, 'id' | 'isNew'>) => Promise<MenuItem>;
  removeDailyMenuItem: (id: string) => Promise<void>;
  clearSession?: () => void;
  /**
   * Enroll a student by email. Optional for HTTP backend; implemented in mock backend for local dev.
   */
  createStudent?: (email: string) => Promise<Student>;
}

export type UserRole = 'student' | 'admin';

export interface Student {
  studentId: string;
  name: string;
  email: string;
  credits: number;
}

export interface AdminUser {
  name: string;
  email: string;
  role: 'admin';
}

export type AppUser = Student | AdminUser | null;

export interface MenuItem {
  id: string;
  name: string;
  credits: number;
  category: string;
  isNew?: boolean;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface OrderItem {
  name: string;
  credits: number;
  qty: number;
}

export type OrderStatus = 'pending' | 'preparing' | 'completed';

export interface Order {
  orderId: string;
  studentId: string;
  studentName: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  timestamp: string;
}

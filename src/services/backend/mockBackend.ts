import type {
  AppUser,
  MenuItem,
  Order,
  Student,
  UserRole
} from '../../types/app';
import type {
  AuthSession,
  BackendAdapter,
  BackendSnapshot,
  OtpRequestResult,
  PlaceOrderResult
} from './types';

const OTP_CODE = '1234';

let students: Student[] = [
  {
    studentId: 'STD-4492',
    name: 'Alex Student',
    email: 'alex@uni.edu',
    credits: 1240
  },
  {
    studentId: 'STD-1102',
    name: 'John Doe',
    email: 'john@uni.edu',
    credits: 450
  },
  {
    studentId: 'STD-2231',
    name: 'Sara Lee',
    email: 'sara@uni.edu',
    credits: 820
  },
  {
    studentId: 'STD-3312',
    name: 'Mike Chen',
    email: 'mike@uni.edu',
    credits: 310
  }
];

let orders: Order[] = [
  {
    orderId: '#845',
    studentId: 'STD-4492',
    studentName: 'Alex Student',
    items: [
      { name: 'Veg Masala Toast', credits: 30, qty: 2 },
      { name: 'Egg Puff', credits: 12, qty: 1 }
    ],
    total: 72,
    status: 'completed',
    timestamp: 'Yesterday, 1:30 PM'
  },
  {
    orderId: '#812',
    studentId: 'STD-4492',
    studentName: 'Alex Student',
    items: [{ name: 'Veg Sandwich', credits: 30, qty: 1 }],
    total: 30,
    status: 'completed',
    timestamp: 'Oct 24, 9:15 AM'
  },
  {
    orderId: '#991',
    studentId: 'STD-1102',
    studentName: 'John Doe',
    items: [{ name: 'Chicken Burger', credits: 70, qty: 1 }],
    total: 70,
    status: 'preparing',
    timestamp: 'Today, 12:30 PM'
  }
];

let dailyMenu: MenuItem[] = [
  {
    id: 'daily-1',
    name: 'Choco Pastry',
    credits: 120,
    category: 'Special',
    isNew: true
  },
  {
    id: 'daily-2',
    name: 'Mango Lassi',
    credits: 60,
    category: 'Special',
    isNew: true
  }
];

let nextOrderNum = 992;

const otpRequests = new Map<string, string>();

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function delay(ms = 180): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function otpKey(email: string, role: UserRole): string {
  return `${role}:${email.toLowerCase()}`;
}

function buildSession(
  user: Exclude<AppUser, null>,
  role: UserRole,
  email: string
): AuthSession {
  return {
    token: `mock|${role}|${encodeURIComponent(email.toLowerCase())}|${Date.now()}`,
    role,
    user
  };
}

function formatTimestamp(date: Date): string {
  const ts = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return `Today, ${ts}`;
}

function computeNextStudentId(): string {
  const maxId = students.reduce((max, student) => {
    const parsed = Number(student.studentId.replace('STD-', ''));
    return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
  }, 1000);

  return `STD-${maxId + 1}`;
}

function createStudentFromEmail(email: string): Student {
  return {
    studentId: computeNextStudentId(),
    name: email.split('@')[0].replace(/[._]/g, ' '),
    email,
    credits: 1000
  };
}

export function createMockBackend(): BackendAdapter {
  return {
    async requestOtp(email, role) {
      await delay();
      otpRequests.set(otpKey(email, role), OTP_CODE);
      const result: OtpRequestResult = {
        message: 'OTP sent successfully.',
        devOtp: OTP_CODE
      };
      return result;
    },

    async verifyOtp(email, role, otp) {
      await delay();

      const requestedOtp = otpRequests.get(otpKey(email, role));
      if (!requestedOtp) {
        throw new Error('OTP not requested for this account.');
      }

      if (otp.length !== 4) {
        throw new Error('OTP must be 4 digits.');
      }

      if (otp !== requestedOtp) {
        throw new Error('Invalid OTP. Please try again.');
      }

      let user: Exclude<AppUser, null>;
      if (role === 'student') {
        const existingStudent = students.find(
          (student) => student.email.toLowerCase() === email.toLowerCase()
        );

        if (existingStudent) {
          user = existingStudent;
        } else {
          const createdStudent = createStudentFromEmail(email);
          students = [createdStudent, ...students];
          user = createdStudent;
        }
      } else {
        user = {
          name: 'Admin User',
          email,
          role: 'admin'
        };
      }

      return buildSession(clone(user), role, email);
    },

    async hydrateSession(token) {
      await delay(100);

      const parts = token.split('|');
      if (parts.length < 4 || parts[0] !== 'mock') {
        return null;
      }

      const role = parts[1] as UserRole;
      if (role !== 'student' && role !== 'admin') {
        return null;
      }

      const email = decodeURIComponent(parts[2]);

      if (role === 'student') {
        const student = students.find(
          (item) => item.email.toLowerCase() === email
        );
        if (!student) {
          return null;
        }
        return { user: clone(student), role };
      }

      return {
        user: { name: 'Admin User', email, role: 'admin' },
        role
      };
    },

    async getSnapshot() {
      await delay(120);

      const snapshot: BackendSnapshot = {
        dailyMenu: clone(dailyMenu),
        orders: clone(orders),
        students: clone(students),
        nextOrderNum
      };

      return snapshot;
    },

    async placeOrder(studentId, items) {
      await delay(200);

      if (!items.length) {
        throw new Error('Cart is empty.');
      }

      const studentIndex = students.findIndex(
        (student) => student.studentId === studentId
      );
      if (studentIndex < 0) {
        throw new Error('Student account was not found.');
      }

      const total = items.reduce(
        (sum, item) => sum + item.credits * item.quantity,
        0
      );
      if (students[studentIndex].credits < total) {
        throw new Error('Insufficient credits to place this order.');
      }

      const orderId = `#${nextOrderNum}`;
      nextOrderNum += 1;

      const newOrder: Order = {
        orderId,
        studentId,
        studentName: students[studentIndex].name,
        items: items.map((item) => ({
          name: item.name,
          credits: item.credits,
          qty: item.quantity
        })),
        total,
        status: 'preparing',
        timestamp: formatTimestamp(new Date())
      };

      orders = [newOrder, ...orders];
      students[studentIndex] = {
        ...students[studentIndex],
        credits: students[studentIndex].credits - total
      };

      const result: PlaceOrderResult = {
        order: clone(newOrder),
        studentCredits: students[studentIndex].credits,
        nextOrderNum
      };

      return result;
    },

    async completeOrder(orderId) {
      await delay(150);
      const orderIndex = orders.findIndex((order) => order.orderId === orderId);

      if (orderIndex < 0) {
        return null;
      }

      orders[orderIndex] = { ...orders[orderIndex], status: 'completed' };
      return clone(orders[orderIndex]);
    },

    async addDailyMenuItem(item) {
      await delay(120);

      const createdItem: MenuItem = {
        id: `daily-${Date.now()}`,
        name: item.name,
        credits: item.credits,
        category: item.category,
        isNew: true
      };

      dailyMenu = [createdItem, ...dailyMenu];
      return clone(createdItem);
    },

    async removeDailyMenuItem(id) {
      await delay(120);
      dailyMenu = dailyMenu.filter((item) => item.id !== id);
    },

    clearSession() {
      // No persistent token in mock mode.
    },

    async createStudent(email) {
      await delay(80);
      const normalized = email.toLowerCase();
      const existing = students.find(
        (student) => student.email.toLowerCase() === normalized
      );
      if (existing) {
        return clone(existing);
      }
      const created = createStudentFromEmail(normalized);
      students = [created, ...students];
      return clone(created);
    }
  };
}

import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { backend } from '../services/backend';
import type {
  BackendSnapshot,
  OtpRequestResult
} from '../services/backend/types';
import type {
  AppUser,
  CartItem,
  MenuItem,
  Order,
  Student,
  UserRole
} from '../types/app';

interface AppState {
  isHydrating: boolean;
  isAuthenticated: boolean;
  user: AppUser;
  role: UserRole | null;
  students: Student[];
  orders: Order[];
  cart: CartItem[];
  dailyMenu: MenuItem[];
  nextOrderNum: number;
  lastError: string | null;
}

const initialState: AppState = {
  isHydrating: true,
  isAuthenticated: false,
  user: null,
  role: null,
  students: [],
  orders: [],
  cart: [],
  dailyMenu: [],
  nextOrderNum: 1,
  lastError: null
};

const A = {
  HYDRATE_START: 'HYDRATE_START',
  HYDRATE_DONE: 'HYDRATE_DONE',
  SET_AUTH: 'SET_AUTH',
  LOGOUT: 'LOGOUT',
  APPLY_SNAPSHOT: 'APPLY_SNAPSHOT',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  ADD_TO_CART: 'ADD_TO_CART',
  REMOVE_FROM_CART: 'REMOVE_FROM_CART',
  CLEAR_CART: 'CLEAR_CART',
  ORDER_PLACED: 'ORDER_PLACED',
  ORDER_COMPLETED: 'ORDER_COMPLETED',
  DAILY_ITEM_ADDED: 'DAILY_ITEM_ADDED',
  DAILY_ITEM_REMOVED: 'DAILY_ITEM_REMOVED'
} as const;

type AppAction =
  | { type: typeof A.HYDRATE_START }
  | { type: typeof A.HYDRATE_DONE }
  | {
      type: typeof A.SET_AUTH;
      payload: { user: Exclude<AppUser, null>; role: UserRole };
    }
  | { type: typeof A.LOGOUT }
  | { type: typeof A.APPLY_SNAPSHOT; payload: BackendSnapshot }
  | { type: typeof A.SET_ERROR; payload: string }
  | { type: typeof A.CLEAR_ERROR }
  | { type: typeof A.ADD_TO_CART; payload: MenuItem }
  | { type: typeof A.REMOVE_FROM_CART; payload: string }
  | { type: typeof A.CLEAR_CART }
  | {
      type: typeof A.ORDER_PLACED;
      payload: { order: Order; studentCredits: number; nextOrderNum: number };
    }
  | { type: typeof A.ORDER_COMPLETED; payload: Order }
  | { type: typeof A.DAILY_ITEM_ADDED; payload: MenuItem }
  | { type: typeof A.DAILY_ITEM_REMOVED; payload: string };

function computeNextOrderNum(orders: Order[]): number {
  const maxOrderNum = orders.reduce((max, order) => {
    const parsed = Number(order.orderId.replace('#', ''));
    return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
  }, 0);

  return maxOrderNum + 1;
}

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case A.HYDRATE_START:
      return { ...state, isHydrating: true };

    case A.HYDRATE_DONE:
      return { ...state, isHydrating: false };

    case A.SET_AUTH:
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        role: action.payload.role
      };

    case A.LOGOUT:
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        role: null,
        cart: []
      };

    case A.APPLY_SNAPSHOT:
      return {
        ...state,
        dailyMenu: action.payload.dailyMenu,
        orders: action.payload.orders,
        students: action.payload.students,
        nextOrderNum:
          action.payload.nextOrderNum ??
          computeNextOrderNum(action.payload.orders)
      };

    case A.SET_ERROR:
      return { ...state, lastError: action.payload };

    case A.CLEAR_ERROR:
      return { ...state, lastError: null };

    case A.ADD_TO_CART: {
      const item = action.payload;
      const existingIndex = state.cart.findIndex(
        (cartItem) => cartItem.id === item.id
      );

      if (existingIndex >= 0) {
        const updatedCart = [...state.cart];
        updatedCart[existingIndex] = {
          ...updatedCart[existingIndex],
          quantity: updatedCart[existingIndex].quantity + 1
        };
        return { ...state, cart: updatedCart };
      }

      return { ...state, cart: [...state.cart, { ...item, quantity: 1 }] };
    }

    case A.REMOVE_FROM_CART: {
      const existingIndex = state.cart.findIndex(
        (cartItem) => cartItem.id === action.payload
      );
      if (existingIndex < 0) {
        return state;
      }

      if (state.cart[existingIndex].quantity > 1) {
        const updatedCart = [...state.cart];
        updatedCart[existingIndex] = {
          ...updatedCart[existingIndex],
          quantity: updatedCart[existingIndex].quantity - 1
        };
        return { ...state, cart: updatedCart };
      }

      return {
        ...state,
        cart: state.cart.filter((cartItem) => cartItem.id !== action.payload)
      };
    }

    case A.CLEAR_CART:
      return { ...state, cart: [] };

    case A.ORDER_PLACED: {
      const { order, nextOrderNum, studentCredits } = action.payload;
      return {
        ...state,
        orders: [order, ...state.orders],
        cart: [],
        nextOrderNum,
        students: state.students.map((student) =>
          student.studentId === order.studentId
            ? { ...student, credits: studentCredits }
            : student
        ),
        user:
          state.user &&
          'studentId' in state.user &&
          state.user.studentId === order.studentId
            ? { ...state.user, credits: studentCredits }
            : state.user
      };
    }

    case A.ORDER_COMPLETED:
      return {
        ...state,
        orders: state.orders.map((order) =>
          order.orderId === action.payload.orderId ? action.payload : order
        )
      };

    case A.DAILY_ITEM_ADDED:
      return { ...state, dailyMenu: [action.payload, ...state.dailyMenu] };

    case A.DAILY_ITEM_REMOVED:
      return {
        ...state,
        dailyMenu: state.dailyMenu.filter((item) => item.id !== action.payload)
      };

    default:
      return state;
  }
}

interface AppContextValue extends AppState {
  requestOtp: (email: string, role: UserRole) => Promise<OtpRequestResult>;
  verifyOtp: (email: string, role: UserRole, otp: string) => Promise<void>;
  login: (email: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  refreshData: () => Promise<void>;
  clearError: () => void;
  addToCart: (item: MenuItem) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  placeOrder: () => Promise<boolean>;
  completeOrder: (orderId: string) => Promise<void>;
  addDailyItem: (item: MenuItem) => Promise<void>;
  removeDailyItem: (id: string) => Promise<void>;
  getStudentOrders: (studentId?: string) => Order[];
  getActiveOrders: (studentId?: string) => Order[];
  getHistoryOrders: (studentId?: string) => Order[];
  getAllActiveOrders: () => Order[];
  cartTotal: number;
  cartCount: number;
  lastOrderId: string;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const refreshData = async () => {
    const snapshot = await backend.getSnapshot();
    dispatch({ type: A.APPLY_SNAPSHOT, payload: snapshot });
  };

  useEffect(() => {
    const bootstrap = async () => {
      dispatch({ type: A.HYDRATE_START });

      try {
        const snapshot = await backend.getSnapshot();
        dispatch({ type: A.APPLY_SNAPSHOT, payload: snapshot });
      } catch (error) {
        dispatch({
          type: A.SET_ERROR,
          payload:
            error instanceof Error
              ? error.message
              : 'Failed to restore session.'
        });
      } finally {
        dispatch({ type: A.HYDRATE_DONE });
      }
    };

    void bootstrap();
  }, []);

  const requestOtp = async (email: string, role: UserRole) => {
    try {
      const result = await backend.requestOtp(email, role);
      dispatch({ type: A.CLEAR_ERROR });
      return result;
    } catch (error) {
      dispatch({
        type: A.SET_ERROR,
        payload: error instanceof Error ? error.message : 'Failed to send OTP.'
      });
      throw error;
    }
  };

  const verifyOtp = async (email: string, role: UserRole, otp: string) => {
    try {
      const session = await backend.verifyOtp(email, role, otp);
      dispatch({
        type: A.SET_AUTH,
        payload: { user: session.user, role: session.role }
      });
      dispatch({ type: A.CLEAR_ERROR });

      const snapshot = await backend.getSnapshot();
      dispatch({ type: A.APPLY_SNAPSHOT, payload: snapshot });
    } catch (error) {
      dispatch({
        type: A.SET_ERROR,
        payload:
          error instanceof Error ? error.message : 'OTP verification failed.'
      });
      throw error;
    }
  };

  // Compatibility helper for existing callers that do not pass OTP yet.
  const login = async (email: string, role: UserRole) => {
    await verifyOtp(email, role, '');
  };

  const logout = async () => {
    backend.clearSession?.();
    dispatch({ type: A.LOGOUT });
    dispatch({ type: A.CLEAR_ERROR });
  };

  const addToCart = (item: MenuItem) =>
    dispatch({ type: A.ADD_TO_CART, payload: item });
  const removeFromCart = (id: string) =>
    dispatch({ type: A.REMOVE_FROM_CART, payload: id });
  const clearCart = () => dispatch({ type: A.CLEAR_CART });

  const placeOrder = async (): Promise<boolean> => {
    if (
      !state.user ||
      !('studentId' in state.user) ||
      state.cart.length === 0
    ) {
      return false;
    }

    try {
      const placed = await backend.placeOrder(state.user.studentId, state.cart);
      dispatch({
        type: A.ORDER_PLACED,
        payload: {
          order: placed.order,
          studentCredits: placed.studentCredits,
          nextOrderNum: placed.nextOrderNum
        }
      });
      dispatch({ type: A.CLEAR_ERROR });
      return true;
    } catch (error) {
      dispatch({
        type: A.SET_ERROR,
        payload:
          error instanceof Error ? error.message : 'Unable to place order.'
      });
      throw error;
    }
  };

  const completeOrder = async (orderId: string) => {
    try {
      const updatedOrder = await backend.completeOrder(orderId);
      if (updatedOrder) {
        dispatch({ type: A.ORDER_COMPLETED, payload: updatedOrder });
      }
      dispatch({ type: A.CLEAR_ERROR });
    } catch (error) {
      dispatch({
        type: A.SET_ERROR,
        payload:
          error instanceof Error ? error.message : 'Failed to complete order.'
      });
      throw error;
    }
  };

  const addDailyItem = async (item: MenuItem) => {
    try {
      const created = await backend.addDailyMenuItem({
        name: item.name,
        credits: item.credits,
        category: item.category
      });
      dispatch({ type: A.DAILY_ITEM_ADDED, payload: created });
      dispatch({ type: A.CLEAR_ERROR });
    } catch (error) {
      dispatch({
        type: A.SET_ERROR,
        payload:
          error instanceof Error
            ? error.message
            : 'Failed to add daily menu item.'
      });
      throw error;
    }
  };

  const removeDailyItem = async (id: string) => {
    try {
      await backend.removeDailyMenuItem(id);
      dispatch({ type: A.DAILY_ITEM_REMOVED, payload: id });
      dispatch({ type: A.CLEAR_ERROR });
    } catch (error) {
      dispatch({
        type: A.SET_ERROR,
        payload:
          error instanceof Error
            ? error.message
            : 'Failed to remove daily menu item.'
      });
      throw error;
    }
  };

  const getStudentOrders = (studentId?: string) =>
    state.orders.filter((order) => order.studentId === studentId);

  const getActiveOrders = (studentId?: string) =>
    state.orders.filter(
      (order) => order.studentId === studentId && order.status === 'preparing'
    );

  const getHistoryOrders = (studentId?: string) =>
    state.orders.filter(
      (order) => order.studentId === studentId && order.status === 'completed'
    );

  const getAllActiveOrders = () =>
    state.orders.filter((order) => order.status === 'preparing');

  const cartTotal = state.cart.reduce(
    (sum, item) => sum + item.credits * item.quantity,
    0
  );
  const cartCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        ...state,
        requestOtp,
        verifyOtp,
        login,
        logout,
        refreshData,
        clearError: () => dispatch({ type: A.CLEAR_ERROR }),
        addToCart,
        removeFromCart,
        clearCart,
        placeOrder,
        completeOrder,
        addDailyItem,
        removeDailyItem,
        getStudentOrders,
        getActiveOrders,
        getHistoryOrders,
        getAllActiveOrders,
        cartTotal,
        cartCount,
        lastOrderId: `#${Math.max(state.nextOrderNum - 1, 0)}`
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

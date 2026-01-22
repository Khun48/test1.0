
export enum UserRole {
  STUDENT = 'STUDENT',
  MANAGER = 'MANAGER',
  ADMIN = 'ADMIN' // ผู้สร้าง (Creator)
}

export type OrderStatus = 'pending' | 'cooking' | 'done' | 'cancelled';

export const FIXED_CATEGORIES = [
  'ร้านญี่ปุ่น',
  'ร้านมะกอ',
  'ร้านตามสั่ง',
  'ร้านข้าวมันไก่',
  'ไก่ทอด',
  'ร้านน้ำ',
  'เบเกอรี่'
] as const;

export type ShopCategory = typeof FIXED_CATEGORIES[number] | string;

export interface User {
  fullName: string;
  department: string;
  level: string;
  role: UserRole;
  managedShopId?: string;
  managedShopName?: string; // ชื่อร้านที่เจ้าของร้านดูแล
}

export interface FoodItem {
  id: string;
  name: string;
  price: number;
  specialPrice?: number;
}

export interface Shop {
  id: string;
  name: string;
  category: ShopCategory;
  ownerName: string;
  items: FoodItem[];
  shopCode: string; // รหัสย่อร้านค้า เช่น JP, MK, TS
}

export interface Order {
  id: string;
  queueNumber: string;
  shopCode: string; // เก็บไว้เพื่อให้กรองเลขคิวได้แม่นยำ
  studentName: string;
  department: string;
  level: string;
  shopName: string;
  itemName: string;
  price: number;
  paymentMethod: 'เงินสด' | 'โอนผ่านธนาคาร';
  status: OrderStatus;
  timestamp: string;
}

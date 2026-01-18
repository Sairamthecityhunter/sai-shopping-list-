export type Category = 
  | "Produce"
  | "Dairy"
  | "Meat"
  | "Bakery"
  | "Pantry"
  | "Frozen"
  | "Other";

export interface ShoppingItem {
  id: string;
  name: string;
  category: Category;
  completed: boolean;
  createdAt: number;
  quantity?: number;
  unit?: string;
}

export interface ShoppingList {
  id: string;
  name: string;
  items: ShoppingItem[];
  createdAt: number;
  updatedAt: number;
  shareCode?: string; // Unique code for sharing the list
  sharedBy?: string; // Name of the person who shared the list (for received lists)
  isShared?: boolean; // Whether this list is currently shared
}

export const CATEGORIES: Category[] = [
  "Produce",
  "Dairy",
  "Meat",
  "Bakery",
  "Pantry",
  "Frozen",
  "Other",
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Produce: "#10B981",
  Dairy: "#3B82F6",
  Meat: "#EF4444",
  Bakery: "#F59E0B",
  Pantry: "#8B5CF6",
  Frozen: "#06B6D4",
  Other: "#6B7280",
};

export const COMMON_UNITS = [
  "pcs",
  "lbs",
  "oz",
  "kg",
  "g",
  "L",
  "mL",
  "cups",
  "tbsp",
  "tsp",
  "bottles",
  "cans",
  "boxes",
  "bags",
  "bunches",
];

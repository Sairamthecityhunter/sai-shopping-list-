import { vi, beforeEach } from "vitest";

// Mock AsyncStorage for testing
const mockStorage: Record<string, string> = {};

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(async (key: string) => {
      return mockStorage[key] || null;
    }),
    setItem: vi.fn(async (key: string, value: string) => {
      mockStorage[key] = value;
    }),
    removeItem: vi.fn(async (key: string) => {
      delete mockStorage[key];
    }),
    clear: vi.fn(async () => {
      Object.keys(mockStorage).forEach((key) => delete mockStorage[key]);
    }),
  },
}));

// Clear mock storage before each test
beforeEach(() => {
  Object.keys(mockStorage).forEach((key) => delete mockStorage[key]);
});

import AsyncStorage from "@react-native-async-storage/async-storage";
import { ShoppingItem, ShoppingList } from "@/types/shopping";
import { isValidShareCode } from "@/lib/share";

const LISTS_KEY = "@shopping_lists";
const CURRENT_LIST_KEY = "@current_list_id";

export const storage = {
  // List Management
  async getLists(): Promise<ShoppingList[]> {
    try {
      const data = await AsyncStorage.getItem(LISTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading lists:", error);
      return [];
    }
  },

  async saveLists(lists: ShoppingList[]): Promise<void> {
    try {
      await AsyncStorage.setItem(LISTS_KEY, JSON.stringify(lists));
    } catch (error) {
      console.error("Error saving lists:", error);
    }
  },

  async createList(name: string): Promise<ShoppingList> {
    const lists = await this.getLists();
    const newList: ShoppingList = {
      id: Date.now().toString(),
      name,
      items: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    lists.push(newList);
    await this.saveLists(lists);
    await this.setCurrentList(newList.id);
    return newList;
  },

  async renameList(id: string, newName: string): Promise<void> {
    const lists = await this.getLists();
    const list = lists.find((l) => l.id === id);
    if (list) {
      list.name = newName;
      list.updatedAt = Date.now();
      await this.saveLists(lists);
    }
  },

  async deleteList(id: string): Promise<void> {
    const lists = await this.getLists();
    const filtered = lists.filter((l) => l.id !== id);
    await this.saveLists(filtered);

    // If deleted list was current, switch to first available list
    const currentId = await this.getCurrentList();
    if (currentId === id && filtered.length > 0) {
      await this.setCurrentList(filtered[0].id);
    } else if (filtered.length === 0) {
      await this.clearCurrentList();
    }
  },

  async getCurrentList(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(CURRENT_LIST_KEY);
    } catch (error) {
      console.error("Error getting current list:", error);
      return null;
    }
  },

  async setCurrentList(id: string): Promise<void> {
    try {
      await AsyncStorage.setItem(CURRENT_LIST_KEY, id);
    } catch (error) {
      console.error("Error setting current list:", error);
    }
  },

  async clearCurrentList(): Promise<void> {
    try {
      await AsyncStorage.removeItem(CURRENT_LIST_KEY);
    } catch (error) {
      console.error("Error clearing current list:", error);
    }
  },

  // Item Management (within a list)
  async getItems(listId: string): Promise<ShoppingItem[]> {
    try {
      const lists = await this.getLists();
      const list = lists.find((l) => l.id === listId);
      return list ? list.items : [];
    } catch (error) {
      console.error("Error loading items:", error);
      return [];
    }
  },

  async addItem(listId: string, item: ShoppingItem): Promise<void> {
    const lists = await this.getLists();
    const list = lists.find((l) => l.id === listId);
    if (list) {
      list.items.push(item);
      list.updatedAt = Date.now();
      await this.saveLists(lists);
    }
  },

  async updateItem(listId: string, id: string, updates: Partial<ShoppingItem>): Promise<void> {
    const lists = await this.getLists();
    const list = lists.find((l) => l.id === listId);
    if (list) {
      const index = list.items.findIndex((item) => item.id === id);
      if (index !== -1) {
        list.items[index] = { ...list.items[index], ...updates };
        list.updatedAt = Date.now();
        await this.saveLists(lists);
      }
    }
  },

  async deleteItem(listId: string, id: string): Promise<void> {
    const lists = await this.getLists();
    const list = lists.find((l) => l.id === listId);
    if (list) {
      list.items = list.items.filter((item) => item.id !== id);
      list.updatedAt = Date.now();
      await this.saveLists(lists);
    }
  },

  // Sharing functionality
  async shareList(id: string): Promise<string> {
    const lists = await this.getLists();
    const list = lists.find((l) => l.id === id);
    if (!list) throw new Error("List not found");

    const { generateShareCode } = await import("@/lib/share");
    const shareCode = generateShareCode();
    list.shareCode = shareCode;
    list.isShared = true;
    list.updatedAt = Date.now();
    await this.saveLists(lists);
    return shareCode;
  },

  async unshareList(id: string): Promise<void> {
    const lists = await this.getLists();
    const list = lists.find((l) => l.id === id);
    if (list) {
      list.shareCode = undefined;
      list.isShared = false;
      list.updatedAt = Date.now();
      await this.saveLists(lists);
    }
  },

  async getListByShareCode(shareCode: string): Promise<ShoppingList | null> {
    const lists = await this.getLists();
    return lists.find((l) => l.shareCode === shareCode) || null;
  },

  // Legacy support: migrate old single-list data to new format
  async migrateOldData(): Promise<void> {
    try {
      const oldData = await AsyncStorage.getItem("@shopping_list_items");
      if (oldData) {
        const items = JSON.parse(oldData);
        const lists = await this.getLists();

        // Only migrate if no lists exist yet
        if (lists.length === 0) {
          const defaultList: ShoppingList = {
            id: "default",
            name: "Shopping List",
            items,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          };
          await this.saveLists([defaultList]);
          await this.setCurrentList("default");
          await AsyncStorage.removeItem("@shopping_list_items");
        }
      }
    } catch (error) {
      console.error("Error migrating old data:", error);
    }
  },
};

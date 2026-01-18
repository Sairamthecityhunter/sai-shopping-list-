import { useState, useEffect } from "react";
import { View, Text, ScrollView, Pressable, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { ShoppingItem } from "@/components/shopping-item";
import { AddItemSheet } from "@/components/add-item-sheet";
import { EditItemSheet } from "@/components/edit-item-sheet";
import { ShoppingItem as ShoppingItemType, Category, ShoppingList } from "@/types/shopping";
import { storage } from "@/lib/storage";
import { IconSymbol } from "@/components/ui/icon-symbol";

export default function HomeScreen() {
  const [currentList, setCurrentList] = useState<ShoppingList | null>(null);
  const [items, setItems] = useState<ShoppingItemType[]>([]);
  const [showCompleted, setShowCompleted] = useState(true);
  const [isAddSheetVisible, setIsAddSheetVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<ShoppingItemType | null>(null);
  const [isEditSheetVisible, setIsEditSheetVisible] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    // Migrate old data if needed
    await storage.migrateOldData();

    // Load current list
    const currentListId = await storage.getCurrentList();
    const lists = await storage.getLists();

    if (lists.length === 0) {
      // Create default list if none exist
      const newList = await storage.createList("Shopping List");
      setCurrentList(newList);
      setItems([]);
    } else if (currentListId) {
      // Load current list
      const list = lists.find((l) => l.id === currentListId);
      if (list) {
        setCurrentList(list);
        setItems(list.items);
      }
    } else {
      // Load first list if no current list set
      setCurrentList(lists[0]);
      setItems(lists[0].items);
      await storage.setCurrentList(lists[0].id);
    }
  };

  const loadItems = async () => {
    if (!currentList) return;
    const loadedItems = await storage.getItems(currentList.id);
    setItems(loadedItems);
  };

  const handleAddItem = async (name: string, category: Category, quantity?: number, unit?: string) => {
    if (!currentList) return;

    const newItem: ShoppingItemType = {
      id: Date.now().toString(),
      name,
      category,
      completed: false,
      createdAt: Date.now(),
      quantity,
      unit,
    };
    await storage.addItem(currentList.id, newItem);
    await loadItems();
  };

  const handleEditItem = (item: ShoppingItemType) => {
    setEditingItem(item);
    setIsEditSheetVisible(true);
  };

  const handleSaveEdit = async (id: string, name: string, category: Category, quantity?: number, unit?: string) => {
    if (!currentList) return;
    await storage.updateItem(currentList.id, id, { name, category, quantity, unit });
    await loadItems();
    setIsEditSheetVisible(false);
  };

  const handleToggleItem = async (id: string) => {
    if (!currentList) return;
    const item = items.find((i) => i.id === id);
    if (item) {
      await storage.updateItem(currentList.id, id, { completed: !item.completed });
      await loadItems();
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!currentList) return;
    await storage.deleteItem(currentList.id, id);
    await loadItems();
  };

  const handleToggleFilter = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setShowCompleted(!showCompleted);
  };

  const displayedItems = showCompleted
    ? items
    : items.filter((item) => !item.completed);

  const groupedItems = displayedItems.reduce(
    (acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = [];
      }
      acc[item.category].push(item);
      return acc;
    },
    {} as Record<Category, ShoppingItemType[]>
  );

  const categories = Object.keys(groupedItems) as Category[];
  const completedCount = items.filter((i) => i.completed).length;
  const totalCount = items.length;

  return (
    <ScreenContainer>
      <View className="flex-1">
        {/* Header */}
        <View className="px-6 pt-4 pb-3 border-b border-border">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-3xl font-bold text-foreground">{currentList?.name || "Shopping List"}</Text>
            <Pressable
              onPress={handleToggleFilter}
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
              className="px-3 py-1 bg-surface rounded-full border border-border"
            >
              <Text className="text-sm font-semibold text-foreground">
                {showCompleted ? "Hide Done" : "Show All"}
              </Text>
            </Pressable>
          </View>
          {totalCount > 0 && (
            <Text className="text-sm text-muted">
              {completedCount} of {totalCount} completed
            </Text>
          )}
        </View>

        {/* List */}
        <ScrollView className="flex-1 px-6" contentContainerStyle={{ paddingVertical: 16 }}>
          {displayedItems.length === 0 ? (
            <View className="flex-1 items-center justify-center py-20">
              <Text className="text-6xl mb-4">🛒</Text>
              <Text className="text-xl font-bold text-foreground mb-2">
                {items.length === 0 ? "Your list is empty" : "All items completed!"}
              </Text>
              <Text className="text-base text-muted text-center">
                {items.length === 0
                  ? "Tap the + button to add your first item"
                  : "Great job! Toggle the filter to see completed items"}
              </Text>
            </View>
          ) : (
            categories.map((category) => (
              <View key={category} className="mb-6">
                <View className="flex-row items-center mb-3">
                  <View className="flex-1 h-px bg-border" />
                  <Text className="px-3 text-sm font-bold text-muted uppercase">
                    {category} ({groupedItems[category].length})
                  </Text>
                  <View className="flex-1 h-px bg-border" />
                </View>
                {groupedItems[category].map((item) => (
                  <ShoppingItem
                    key={item.id}
                    item={item}
                    onToggle={handleToggleItem}
                    onDelete={handleDeleteItem}
                    onEdit={handleEditItem}
                  />
                ))}
              </View>
            ))
          )}
        </ScrollView>

        {/* Floating Action Button */}
        <View className="absolute bottom-6 right-6">
          <Pressable
            onPress={() => {
              if (Platform.OS !== "web") {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }
              setIsAddSheetVisible(true);
            }}
            style={({ pressed }) => [
              {
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: "#10B981",
                alignItems: "center",
                justifyContent: "center",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 8,
                transform: [{ scale: pressed ? 0.97 : 1 }],
              },
            ]}
          >
            <Text className="text-white text-3xl font-light">+</Text>
          </Pressable>
        </View>

        {/* Add Item Sheet */}
        <AddItemSheet
          visible={isAddSheetVisible}
          onClose={() => setIsAddSheetVisible(false)}
          onAdd={handleAddItem}
        />

        {/* Edit Item Sheet */}
        <EditItemSheet
          visible={isEditSheetVisible}
          item={editingItem}
          onClose={() => setIsEditSheetVisible(false)}
          onSave={handleSaveEdit}
        />
      </View>
    </ScreenContainer>
  );
}

import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import * as Haptics from "expo-haptics";
import { Category, CATEGORIES, CATEGORY_COLORS, COMMON_UNITS } from "@/types/shopping";
import { cn } from "@/lib/utils";
import { useColors } from "@/hooks/use-colors";

interface AddItemSheetProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (name: string, category: Category, quantity?: number, unit?: string) => void;
}

export function AddItemSheet({ visible, onClose, onAdd }: AddItemSheetProps) {
  const colors = useColors();
  const [itemName, setItemName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category>("Other");
  const [quantity, setQuantity] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("");

  const handleAdd = () => {
    if (itemName.trim()) {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      const qty = quantity ? parseFloat(quantity) : undefined;
      const unit = selectedUnit || undefined;
      onAdd(itemName.trim(), selectedCategory, qty, unit);
      setItemName("");
      setSelectedCategory("Other");
      setQuantity("");
      setSelectedUnit("");
      onClose();
    }
  };

  const handleClose = () => {
    setItemName("");
    setSelectedCategory("Other");
    setQuantity("");
    setSelectedUnit("");
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" }}
          onPress={handleClose}
        >
          <Pressable onPress={(e: any) => e.stopPropagation()}>
            <View
              style={{ backgroundColor: colors.background, maxHeight: "90%" }}
              className="rounded-t-3xl p-6 pb-8"
            >
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View className="flex-row items-center justify-between mb-6">
                  <Text className="text-2xl font-bold text-foreground">Add Item</Text>
                  <Pressable
                    onPress={handleClose}
                    style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
                  >
                    <Text className="text-lg text-muted">Cancel</Text>
                  </Pressable>
                </View>

                {/* Item Name Input */}
                <View className="mb-6">
                  <Text className="text-sm font-semibold text-foreground mb-2">Item Name</Text>
                  <TextInput
                    value={itemName}
                    onChangeText={setItemName}
                    placeholder="e.g., Milk, Bread, Apples"
                    placeholderTextColor={colors.muted}
                    returnKeyType="done"
                    onSubmitEditing={handleAdd}
                    autoFocus
                    style={{
                      backgroundColor: colors.surface,
                      color: colors.text,
                      borderColor: colors.border,
                    }}
                    className="border rounded-xl px-4 py-3 text-base"
                  />
                </View>

                {/* Quantity and Unit Row */}
                <View className="mb-6">
                  <Text className="text-sm font-semibold text-foreground mb-2">
                    Quantity & Unit (Optional)
                  </Text>
                  <View className="flex-row gap-3">
                    {/* Quantity Input */}
                    <View className="flex-1">
                      <TextInput
                        value={quantity}
                        onChangeText={setQuantity}
                        placeholder="Amount"
                        placeholderTextColor={colors.muted}
                        keyboardType="decimal-pad"
                        style={{
                          backgroundColor: colors.surface,
                          color: colors.text,
                          borderColor: colors.border,
                        }}
                        className="border rounded-xl px-4 py-3 text-base"
                      />
                    </View>

                    {/* Unit Input */}
                    <View className="flex-1">
                      <TextInput
                        value={selectedUnit}
                        onChangeText={setSelectedUnit}
                        placeholder="Unit"
                        placeholderTextColor={colors.muted}
                        style={{
                          backgroundColor: colors.surface,
                          color: colors.text,
                          borderColor: colors.border,
                        }}
                        className="border rounded-xl px-4 py-3 text-base"
                      />
                    </View>
                  </View>

                  {/* Common Units Quick Select */}
                  <View className="flex-row flex-wrap gap-2 mt-3">
                    {COMMON_UNITS.slice(0, 8).map((unit) => (
                      <Pressable
                        key={unit}
                        onPress={() => {
                          setSelectedUnit(unit);
                          if (Platform.OS !== "web") {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          }
                        }}
                        style={({ pressed }) => [
                          {
                            backgroundColor:
                              selectedUnit === unit ? colors.primary : colors.surface,
                            borderColor: selectedUnit === unit ? colors.primary : colors.border,
                            opacity: pressed ? 0.7 : 1,
                          },
                        ]}
                        className="px-3 py-1.5 rounded-full border"
                      >
                        <Text
                          className={cn(
                            "text-xs font-medium",
                            selectedUnit === unit ? "text-white" : "text-foreground"
                          )}
                        >
                          {unit}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                {/* Category Selection */}
                <View className="mb-6">
                  <Text className="text-sm font-semibold text-foreground mb-3">Category</Text>
                  <View className="flex-row flex-wrap gap-2">
                    {CATEGORIES.map((category) => (
                      <Pressable
                        key={category}
                        onPress={() => {
                          setSelectedCategory(category);
                          if (Platform.OS !== "web") {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          }
                        }}
                        style={({ pressed }) => [
                          {
                            backgroundColor:
                              selectedCategory === category
                                ? CATEGORY_COLORS[category]
                                : colors.surface,
                            borderColor:
                              selectedCategory === category
                                ? CATEGORY_COLORS[category]
                                : colors.border,
                            opacity: pressed ? 0.7 : 1,
                          },
                        ]}
                        className="px-4 py-2 rounded-full border"
                      >
                        <Text
                          className={cn(
                            "text-sm font-semibold",
                            selectedCategory === category ? "text-white" : "text-foreground"
                          )}
                        >
                          {category}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                {/* Add Button */}
                <Pressable
                  onPress={handleAdd}
                  disabled={!itemName.trim()}
                  style={({ pressed }) => [
                    {
                      backgroundColor: itemName.trim() ? "#10B981" : colors.border,
                      transform: [{ scale: pressed ? 0.97 : 1 }],
                    },
                  ]}
                  className="py-4 rounded-full items-center"
                >
                  <Text className="text-white text-base font-bold">Add to List</Text>
                </Pressable>
              </ScrollView>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

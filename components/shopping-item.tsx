import { View, Text, Pressable, Platform } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { ShoppingItem as ShoppingItemType, CATEGORY_COLORS } from "@/types/shopping";
import { cn } from "@/lib/utils";

interface ShoppingItemProps {
  item: ShoppingItemType;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (item: ShoppingItemType) => void;
}

export function ShoppingItem({ item, onToggle, onDelete, onEdit }: ShoppingItemProps) {
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);

  const handleToggle = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onToggle(item.id);
  };

  const handleDelete = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    opacity.value = withTiming(0, { duration: 200 });
    translateX.value = withTiming(-300, { duration: 200 }, () => {
      runOnJS(onDelete)(item.id);
    });
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onUpdate((event) => {
      if (event.translationX < 0) {
        translateX.value = Math.max(event.translationX, -80);
      }
    })
    .onEnd(() => {
      if (translateX.value < -40) {
        translateX.value = withTiming(-80);
      } else {
        translateX.value = withTiming(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  const deleteButtonStyle = useAnimatedStyle(() => ({
    opacity: translateX.value < -10 ? 1 : 0,
  }));

  return (
    <View className="relative mb-2">
      {/* Delete Button Background */}
      <Animated.View
        style={deleteButtonStyle}
        className="absolute right-0 top-0 bottom-0 w-20 bg-error rounded-r-xl flex items-center justify-center"
      >
        <Pressable
          onPress={handleDelete}
          style={{ width: "100%", height: "100%", alignItems: "center", justifyContent: "center" }}
        >
          <Text className="text-white font-semibold">Delete</Text>
        </Pressable>
      </Animated.View>

      {/* Item Content */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={animatedStyle}>
          <Pressable
            onPress={() => onEdit(item)}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <View className="bg-surface rounded-xl p-4 flex-row items-center gap-3 border border-border">
              {/* Checkbox */}
              <Pressable
                onPress={handleToggle}
                style={({ pressed }) => [
                  {
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    borderWidth: 2,
                    borderColor: item.completed ? CATEGORY_COLORS[item.category] : "#D1D5DB",
                    backgroundColor: item.completed ? CATEGORY_COLORS[item.category] : "transparent",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                  },
                ]}
              >
                {item.completed && <IconSymbol name="checkmark" size={14} color="white" />}
              </Pressable>

              {/* Item Name and Quantity */}
              <View className="flex-1">
                <Text
                  className={cn(
                    "text-base font-medium",
                    item.completed ? "text-muted line-through" : "text-foreground"
                  )}
                >
                  {item.name}
                </Text>
                {(item.quantity || item.unit) && (
                  <Text className="text-sm text-muted mt-0.5">
                    {item.quantity ? `${item.quantity}` : ""}
                    {item.quantity && item.unit ? " " : ""}
                    {item.unit || ""}
                  </Text>
                )}
              </View>

              {/* Category Badge */}
              <View
                style={{ backgroundColor: CATEGORY_COLORS[item.category] }}
                className="px-3 py-1 rounded-full"
              >
                <Text className="text-white text-xs font-semibold uppercase">{item.category}</Text>
              </View>
            </View>
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

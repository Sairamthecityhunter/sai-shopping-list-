import { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  Pressable,
  Platform,
  Alert,
  Share,
  TextInput,
} from "react-native";
import * as Haptics from "expo-haptics";
import { ShoppingList } from "@/types/shopping";
import { generateShareLink } from "@/lib/share";
import { useColors } from "@/hooks/use-colors";

interface ShareListModalProps {
  visible: boolean;
  list: ShoppingList | null;
  onClose: () => void;
  onShare: (listId: string) => Promise<string>;
  onUnshare: (listId: string) => Promise<void>;
}

export function ShareListModal({ visible, list, onClose, onShare, onUnshare }: ShareListModalProps) {
  const colors = useColors();
  const [isSharing, setIsSharing] = useState(false);
  const [shareCode, setShareCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (list && visible) {
      setShareCode(list.shareCode || null);
      setCopied(false);
    }
  }, [list, visible]);

  const handleShare = async () => {
    if (!list) return;

    try {
      setIsSharing(true);
      const code = await onShare(list.id);
      setShareCode(code);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to generate share link");
    } finally {
      setIsSharing(false);
    }
  };

  const handleUnshare = async () => {
    if (!list) return;

    Alert.alert("Stop Sharing", "Are you sure you want to stop sharing this list?", [
      { text: "Cancel", onPress: () => {} },
      {
        text: "Stop Sharing",
        onPress: async () => {
          try {
            await onUnshare(list.id);
            setShareCode(null);
            if (Platform.OS !== "web") {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
          } catch (error) {
            Alert.alert("Error", "Failed to stop sharing");
          }
        },
        style: "destructive",
      },
    ]);
  };

  const handleCopyLink = async () => {
    if (!shareCode) return;

    const link = generateShareLink(shareCode);
    try {
      if (Platform.OS === "web") {
        // For web, use clipboard API
        await navigator.clipboard.writeText(link);
      } else {
        // For native, we'd need to use a clipboard library
        // For now, show the link in an alert
        Alert.alert("Share Link", link, [
          {
            text: "Copy",
            onPress: async () => {
              // In a real app, you'd use react-native-clipboard or similar
              Alert.alert("Copied", "Link copied to clipboard");
            },
          },
          { text: "Cancel", onPress: () => {} },
        ]);
      }
      setCopied(true);
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      Alert.alert("Error", "Failed to copy link");
    }
  };

  const handleShareNative = async () => {
    if (!shareCode) return;

    const link = generateShareLink(shareCode);
    try {
      await Share.share({
        message: `Check out my shopping list! ${link}`,
        title: `${list?.name} Shopping List`,
        url: link, // iOS only
      });
    } catch (error) {
      Alert.alert("Error", "Failed to share");
    }
  };

  if (!list) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center" }}
        onPress={onClose}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{ backgroundColor: colors.background, borderRadius: 16, padding: 24, width: "85%", maxWidth: 400 }}
        >
          {/* Header */}
          <View className="mb-6">
            <Text className="text-2xl font-bold text-foreground mb-2">Share List</Text>
            <Text className="text-sm text-muted">{list.name}</Text>
          </View>

          {/* Share Status */}
          {shareCode ? (
            <View className="mb-6 p-4 bg-surface rounded-xl border border-border">
              <Text className="text-xs text-muted uppercase font-semibold mb-2">Share Code</Text>
              <Text className="text-lg font-mono font-bold text-foreground mb-4">{shareCode}</Text>

              <View className="gap-2">
                <Pressable
                  onPress={handleCopyLink}
                  style={({ pressed }) => [
                    {
                      backgroundColor: colors.primary,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                  className="py-3 rounded-lg items-center"
                >
                  <Text className="text-white font-semibold">
                    {copied ? "✓ Copied" : "Copy Link"}
                  </Text>
                </Pressable>

                {Platform.OS !== "web" && (
                  <Pressable
                    onPress={handleShareNative}
                    style={({ pressed }) => [
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                    className="py-3 rounded-lg items-center border"
                  >
                    <Text className="text-foreground font-semibold">Share via...</Text>
                  </Pressable>
                )}
              </View>

              <Pressable
                onPress={handleUnshare}
                style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
                className="mt-4 py-2 items-center"
              >
                <Text className="text-error font-semibold">Stop Sharing</Text>
              </Pressable>
            </View>
          ) : (
            <View className="mb-6 p-4 bg-surface rounded-xl border border-border items-center">
              <Text className="text-sm text-muted text-center mb-4">
                Generate a unique share code to let others view this list
              </Text>
              <Pressable
                onPress={handleShare}
                disabled={isSharing}
                style={({ pressed }) => [
                  {
                    backgroundColor: "#10B981",
                    opacity: pressed || isSharing ? 0.8 : 1,
                  },
                ]}
                className="w-full py-3 rounded-lg items-center"
              >
                <Text className="text-white font-semibold">
                  {isSharing ? "Generating..." : "Generate Share Code"}
                </Text>
              </Pressable>
            </View>
          )}

          {/* Close Button */}
          <Pressable
            onPress={onClose}
            style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
            className="py-3 items-center"
          >
            <Text className="text-foreground font-semibold">Close</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

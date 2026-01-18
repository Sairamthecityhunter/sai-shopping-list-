import { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, Pressable, Platform, Alert, TextInput, Modal, KeyboardAvoidingView } from "react-native";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { ShoppingList } from "@/types/shopping";
import { storage } from "@/lib/storage";
import { useColors } from "@/hooks/use-colors";
import { useFocusEffect } from "@react-navigation/native";
import { ShareListModal } from "@/components/share-list-modal";

export default function ListsScreen() {
  const colors = useColors();
  const [lists, setLists] = useState<ShoppingList[]>([]);
  const [isCreateSheetVisible, setIsCreateSheetVisible] = useState(false);
  const [isRenameSheetVisible, setIsRenameSheetVisible] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [renamingList, setRenamingList] = useState<ShoppingList | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [sharingList, setSharingList] = useState<ShoppingList | null>(null);
  const [isShareModalVisible, setIsShareModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadLists();
    }, [])
  );

  const loadLists = async () => {
    const loadedLists = await storage.getLists();
    setLists(loadedLists);
  };

  const handleCreateList = async () => {
    if (newListName.trim()) {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      await storage.createList(newListName.trim());
      setNewListName("");
      setIsCreateSheetVisible(false);
      await loadLists();
    }
  };

  const handleSelectList = async (list: ShoppingList) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    await storage.setCurrentList(list.id);
  };

  const handleRenameList = (list: ShoppingList) => {
    setRenamingList(list);
    setRenameValue(list.name);
    setIsRenameSheetVisible(true);
  };

  const handleSaveRename = async () => {
    if (renameValue.trim() && renamingList) {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      await storage.renameList(renamingList.id, renameValue.trim());
      setIsRenameSheetVisible(false);
      setRenamingList(null);
      setRenameValue("");
      await loadLists();
    }
  };

  const handleDeleteList = (list: ShoppingList) => {
    Alert.alert(
      "Delete List",
      `Are you sure you want to delete "${list.name}"? This cannot be undone.`,
      [
        { text: "Cancel", onPress: () => {} },
        {
          text: "Delete",
          onPress: async () => {
            if (Platform.OS !== "web") {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }
            await storage.deleteList(list.id);
            await loadLists();
          },
          style: "destructive",
        },
      ]
    );
  };

  const handleShareList = (list: ShoppingList) => {
    setSharingList(list);
    setIsShareModalVisible(true);
  };

  const handleGenerateShareCode = async (listId: string): Promise<string> => {
    return await storage.shareList(listId);
  };

  const handleStopSharing = async (listId: string) => {
    await storage.unshareList(listId);
    await loadLists();
  };

  const currentListId = lists.length > 0 ? lists[0].id : null;

  return (
    <ScreenContainer>
      <View className="flex-1">
        {/* Header */}
        <View className="px-6 pt-4 pb-4 border-b border-border">
          <View className="flex-row items-center justify-between">
            <Text className="text-3xl font-bold text-foreground">My Lists</Text>
            <Pressable
              onPress={() => setIsCreateSheetVisible(true)}
              style={({ pressed }) => [
                {
                  backgroundColor: "#10B981",
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
              className="px-4 py-2 rounded-full"
            >
              <Text className="text-white font-semibold">+ New</Text>
            </Pressable>
          </View>
        </View>

        {/* Lists */}
        <ScrollView className="flex-1 px-6" contentContainerStyle={{ paddingVertical: 16 }}>
          {lists.length === 0 ? (
            <View className="flex-1 items-center justify-center py-20">
              <Text className="text-6xl mb-4">📋</Text>
              <Text className="text-xl font-bold text-foreground mb-2">No lists yet</Text>
              <Text className="text-base text-muted text-center">
                Tap the + New button to create your first shopping list
              </Text>
            </View>
          ) : (
            lists.map((list) => (
              <View key={list.id} className="mb-3">
                <Pressable
                  onPress={() => handleSelectList(list)}
                  style={({ pressed }) => [
                    {
                      backgroundColor: currentListId === list.id ? "#10B98120" : colors.surface,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                  className="bg-surface rounded-xl p-4 border border-border flex-row items-center justify-between"
                >
                  <View className="flex-1">
                    <Text className="text-lg font-semibold text-foreground">{list.name}</Text>
                    <Text className="text-sm text-muted mt-1">
                      {list.items.length} item{list.items.length !== 1 ? "s" : ""}
                    </Text>
                  </View>
                  {currentListId === list.id && (
                    <View className="ml-3 px-3 py-1 bg-primary rounded-full">
                      <Text className="text-white text-xs font-semibold">Current</Text>
                    </View>
                  )}
                </Pressable>

                {/* List Actions */}
                <View className="flex-row gap-2 mt-2 ml-4">
                  <Pressable
                    onPress={() => handleShareList(list)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
                    className="flex-1 py-2 px-3 bg-surface rounded-lg border border-border items-center"
                  >
                    <Text className="text-sm font-medium text-foreground">Share</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleRenameList(list)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
                    className="flex-1 py-2 px-3 bg-surface rounded-lg border border-border items-center"
                  >
                    <Text className="text-sm font-medium text-foreground">Rename</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleDeleteList(list)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
                    className="flex-1 py-2 px-3 bg-error rounded-lg border border-error items-center"
                  >
                    <Text className="text-sm font-medium text-white">Delete</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </ScrollView>

        {/* Create List Sheet */}
        <Modal visible={isCreateSheetVisible} transparent animationType="slide" onRequestClose={() => setIsCreateSheetVisible(false)}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
            <Pressable
              style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" }}
              onPress={() => setIsCreateSheetVisible(false)}
            >
              <Pressable onPress={(e) => e.stopPropagation()}>
                <View style={{ backgroundColor: colors.background }} className="rounded-t-3xl p-6 pb-8">
                  <View className="flex-row items-center justify-between mb-6">
                    <Text className="text-2xl font-bold text-foreground">Create List</Text>
                    <Pressable onPress={() => setIsCreateSheetVisible(false)} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
                      <Text className="text-lg text-muted">Cancel</Text>
                    </Pressable>
                  </View>

                  <View className="mb-6">
                    <Text className="text-sm font-semibold text-foreground mb-2">List Name</Text>
                    <TextInput
                      value={newListName}
                      onChangeText={setNewListName}
                      placeholder="e.g., Weekly Groceries"
                      placeholderTextColor={colors.muted}
                      returnKeyType="done"
                      onSubmitEditing={handleCreateList}
                      autoFocus
                      style={{
                        backgroundColor: colors.surface,
                        color: colors.text,
                        borderColor: colors.border,
                      }}
                      className="border rounded-xl px-4 py-3 text-base"
                    />
                  </View>

                  <Pressable
                    onPress={handleCreateList}
                    disabled={!newListName.trim()}
                    style={({ pressed }) => [
                      {
                        backgroundColor: newListName.trim() ? "#10B981" : colors.border,
                        transform: [{ scale: pressed ? 0.97 : 1 }],
                      },
                    ]}
                    className="py-4 rounded-full items-center"
                  >
                    <Text className="text-white text-base font-bold">Create List</Text>
                  </Pressable>
                </View>
              </Pressable>
            </Pressable>
          </KeyboardAvoidingView>
        </Modal>

        {/* Share List Modal */}
        <ShareListModal
          visible={isShareModalVisible}
          list={sharingList}
          onClose={() => setIsShareModalVisible(false)}
          onShare={handleGenerateShareCode}
          onUnshare={handleStopSharing}
        />

        {/* Rename List Sheet */}
        <Modal visible={isRenameSheetVisible} transparent animationType="slide" onRequestClose={() => setIsRenameSheetVisible(false)}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
            <Pressable
              style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" }}
              onPress={() => setIsRenameSheetVisible(false)}
            >
              <Pressable onPress={(e) => e.stopPropagation()}>
                <View style={{ backgroundColor: colors.background }} className="rounded-t-3xl p-6 pb-8">
                  <View className="flex-row items-center justify-between mb-6">
                    <Text className="text-2xl font-bold text-foreground">Rename List</Text>
                    <Pressable onPress={() => setIsRenameSheetVisible(false)} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
                      <Text className="text-lg text-muted">Cancel</Text>
                    </Pressable>
                  </View>

                  <View className="mb-6">
                    <Text className="text-sm font-semibold text-foreground mb-2">New Name</Text>
                    <TextInput
                      value={renameValue}
                      onChangeText={setRenameValue}
                      placeholder="List name"
                      placeholderTextColor={colors.muted}
                      returnKeyType="done"
                      onSubmitEditing={handleSaveRename}
                      autoFocus
                      style={{
                        backgroundColor: colors.surface,
                        color: colors.text,
                        borderColor: colors.border,
                      }}
                      className="border rounded-xl px-4 py-3 text-base"
                    />
                  </View>

                  <Pressable
                    onPress={handleSaveRename}
                    disabled={!renameValue.trim()}
                    style={({ pressed }) => [
                      {
                        backgroundColor: renameValue.trim() ? "#10B981" : colors.border,
                        transform: [{ scale: pressed ? 0.97 : 1 }],
                      },
                    ]}
                    className="py-4 rounded-full items-center"
                  >
                    <Text className="text-white text-base font-bold">Save</Text>
                  </Pressable>
                </View>
              </Pressable>
            </Pressable>
          </KeyboardAvoidingView>
        </Modal>
      </View>
    </ScreenContainer>
  );
}

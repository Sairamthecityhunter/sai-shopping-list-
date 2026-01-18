import { useState, useEffect } from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator, ScrollView } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useCollaborativeList } from "@/hooks/use-collaborative-list";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";

export default function CollaborativeScreen() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [selectedListId, setSelectedListId] = useState<number | null>(null);

  // Get user's lists
  const { data: lists = [], isLoading: listsLoading } = trpc.shoppingLists.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Use collaborative list hook
  const { items, collaborators, isLoading, error } = useCollaborativeList(selectedListId);

  if (authLoading) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" />
      </ScreenContainer>
    );
  }

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center p-4">
        <Text className="text-lg font-semibold text-foreground mb-2">Sign in to collaborate</Text>
        <Text className="text-sm text-muted text-center">
          You need to be signed in to use collaborative lists
        </Text>
      </ScreenContainer>
    );
  }

  if (listsLoading) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" />
      </ScreenContainer>
    );
  }

  if (!selectedListId) {
    return (
      <ScreenContainer className="flex-1 p-4">
        <Text className="text-2xl font-bold text-foreground mb-4">Collaborative Lists</Text>
        {lists.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-center text-muted">No lists yet. Create one to get started!</Text>
          </View>
        ) : (
          <FlatList
            data={lists}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => setSelectedListId(item.id)}
                className="bg-surface rounded-lg p-4 mb-3 border border-border"
              >
                <Text className="text-lg font-semibold text-foreground">{item.name}</Text>
                <Text className="text-sm text-muted mt-1">
                  {item.isShared ? "Shared" : "Private"}
                </Text>
              </Pressable>
            )}
          />
        )}
      </ScreenContainer>
    );
  }

  const selectedList = lists.find((l) => l.id === selectedListId);

  return (
    <ScreenContainer className="flex-1 p-4">
      <Pressable onPress={() => setSelectedListId(null)} className="mb-4">
        <Text className="text-primary font-semibold">← Back</Text>
      </Pressable>

      <Text className="text-2xl font-bold text-foreground mb-2">{selectedList?.name}</Text>

      {error && (
        <View className="bg-error/10 border border-error rounded-lg p-3 mb-4">
          <Text className="text-error text-sm">{error}</Text>
        </View>
      )}

      <ScrollView className="flex-1 mb-4">
        <Text className="text-sm font-semibold text-muted mb-2">Items ({items.length})</Text>
        {items.length === 0 ? (
          <Text className="text-muted text-center py-4">No items yet</Text>
        ) : (
          items.map((item) => (
            <View key={item.id} className="bg-surface rounded-lg p-3 mb-2 border border-border">
              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className={cn("font-semibold", item.completed && "line-through text-muted")}>
                    {item.name}
                  </Text>
                  {item.quantity && (
                    <Text className="text-sm text-muted mt-1">
                      {item.quantity} {item.unit || ""}
                    </Text>
                  )}
                </View>
                <Text className="text-xs text-muted bg-background rounded px-2 py-1">
                  {item.category}
                </Text>
              </View>
            </View>
          ))
        )}

        <Text className="text-sm font-semibold text-muted mt-6 mb-2">
          Collaborators ({collaborators.length})
        </Text>
        {collaborators.map((collab) => (
          <View key={collab.id} className="bg-surface rounded-lg p-3 mb-2 border border-border">
            <Text className="font-semibold text-foreground">User {collab.userId}</Text>
            <Text className="text-xs text-muted mt-1 capitalize">{collab.role}</Text>
          </View>
        ))}
      </ScrollView>

      {isLoading && (
        <View className="items-center py-2">
          <ActivityIndicator size="small" />
          <Text className="text-xs text-muted mt-1">Syncing...</Text>
        </View>
      )}
    </ScreenContainer>
  );
}

import { useEffect, useState, useCallback } from "react";
import { trpc } from "@/lib/trpc";

interface CollaborativeListState {
  listId: number | null;
  isLoading: boolean;
  error: string | null;
  lastSync: number;
}

/**
 * Hook for managing collaborative list synchronization
 * Polls the backend for updates at regular intervals
 */
export function useCollaborativeList(listId: number | null) {
  const [state, setState] = useState<CollaborativeListState>({
    listId,
    isLoading: false,
    error: null,
    lastSync: 0,
  });

  // Query for list items
  const { data: items = [], refetch: refetchItems } = trpc.shoppingItems.list.useQuery(
    { listId: listId || 0 },
    { enabled: !!listId }
  );

  // Query for collaborators
  const { data: collaborators = [], refetch: refetchCollaborators } = trpc.collaborators.list.useQuery(
    { listId: listId || 0 },
    { enabled: !!listId }
  );

  // Mutations
  const addItemMutation = trpc.shoppingItems.add.useMutation({
    onSuccess: () => refetchItems(),
  });

  const updateItemMutation = trpc.shoppingItems.update.useMutation({
    onSuccess: () => refetchItems(),
  });

  const deleteItemMutation = trpc.shoppingItems.delete.useMutation({
    onSuccess: () => refetchItems(),
  });

  // Set up polling for real-time updates
  useEffect(() => {
    if (!listId) return;

    // Initial sync
    refetchItems();
    refetchCollaborators();

    // Poll every 3 seconds for updates
    const pollInterval = setInterval(() => {
      refetchItems();
      refetchCollaborators();
      setState((prev) => ({
        ...prev,
        lastSync: Date.now(),
      }));
    }, 3000);

    return () => clearInterval(pollInterval);
  }, [listId, refetchItems, refetchCollaborators]);

  const addItem = useCallback(
    async (name: string, category: string, quantity?: number, unit?: string) => {
      if (!listId) return;
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        await addItemMutation.mutateAsync({
          listId,
          name,
          category,
          quantity,
          unit,
        });
      } catch (error) {
        setState((prev) => ({
          ...prev,
          error: error instanceof Error ? error.message : "Failed to add item",
        }));
      } finally {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    },
    [listId, addItemMutation]
  );

  const updateItem = useCallback(
    async (itemId: number, updates: Partial<{ name: string; category: string; completed: number; quantity: number; unit: string }>) => {
      if (!listId) return;
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        await updateItemMutation.mutateAsync({
          id: itemId,
          listId,
          ...updates,
        });
      } catch (error) {
        setState((prev) => ({
          ...prev,
          error: error instanceof Error ? error.message : "Failed to update item",
        }));
      } finally {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    },
    [listId, updateItemMutation]
  );

  const deleteItem = useCallback(
    async (itemId: number) => {
      if (!listId) return;
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        await deleteItemMutation.mutateAsync({
          id: itemId,
          listId,
        });
      } catch (error) {
        setState((prev) => ({
          ...prev,
          error: error instanceof Error ? error.message : "Failed to delete item",
        }));
      } finally {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    },
    [listId, deleteItemMutation]
  );

  return {
    items,
    collaborators,
    isLoading: state.isLoading || addItemMutation.isPending || updateItemMutation.isPending || deleteItemMutation.isPending,
    error: state.error,
    lastSync: state.lastSync,
    addItem,
    updateItem,
    deleteItem,
  };
}

import { useCallback, useEffect, useState } from "react";
import { mockApi } from "../mockApi";
import { useNotifications } from "../notifications";

export function useResource(resource, labels) {
  const { pushNotification } = useNotifications();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await mockApi.list(resource);
    setItems(data);
    setLoading(false);
  }, [resource]);

  useEffect(() => {
    load();
  }, [load]);

  const createItem = useCallback(
    async (payload) => {
      const created = await mockApi.create(resource, payload);
      setItems((current) => [created, ...current]);
      pushNotification({
        title: `${labels.singular} created`,
        message: `${created[labels.primaryField]} was added successfully.`,
        tone: "success",
      });
      return created;
    },
    [labels.primaryField, labels.singular, pushNotification, resource],
  );

  const updateItem = useCallback(
    async (id, payload) => {
      const updated = await mockApi.update(resource, id, payload);
      setItems((current) => current.map((item) => (item.id === id ? updated : item)));
      pushNotification({
        title: `${labels.singular} updated`,
        message: `${updated[labels.primaryField]} was updated successfully.`,
        tone: "info",
      });
      return updated;
    },
    [labels.primaryField, labels.singular, pushNotification, resource],
  );

  const deleteItem = useCallback(
    async (item) => {
      await mockApi.remove(resource, item.id);
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      pushNotification({
        title: `${labels.singular} deleted`,
        message: `${item[labels.primaryField]} was removed from ${labels.plural.toLowerCase()}.`,
        tone: "warning",
      });
    },
    [labels.plural, labels.primaryField, labels.singular, pushNotification, resource],
  );

  return {
    items,
    loading,
    createItem,
    updateItem,
    deleteItem,
    reload: load,
  };
}

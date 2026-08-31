import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};
const getServerSnapshot = () => false;

export function useMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    getServerSnapshot
  );
}

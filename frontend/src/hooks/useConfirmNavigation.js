import { useBlocker } from "react-router-dom";

export function useConfirmNavigation(when, message) {
  useBlocker((tx) => {
    if (when) {
      if (window.confirm(message)) {
        tx.retry();
      }
    } else {
      tx.retry();
    }
  }, when);
}


import { useCallback, useRef } from "react";
import {
  useBeforeUnload,
  useBlocker,
} from "react-router-dom";

export function useUnsavedChanges(hasUnsavedChanges: boolean) {
  const navigationAllowedRef = useRef(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasUnsavedChanges &&
      !navigationAllowedRef.current &&
      (
        currentLocation.pathname !== nextLocation.pathname ||
        currentLocation.search !== nextLocation.search ||
        currentLocation.hash !== nextLocation.hash
      ),
  );

  useBeforeUnload(
    useCallback(
      (event: BeforeUnloadEvent) => {
        if (
          !hasUnsavedChanges ||
          navigationAllowedRef.current
        ) {
          return;
        }

        event.preventDefault();
        event.returnValue = "";
      },
      [hasUnsavedChanges],
    ),
    { capture: true },
  );

  function allowNavigation() {
    navigationAllowedRef.current = true;
  }

  function continueBlockedNavigation() {
    if (blocker.state !== "blocked") {
      return;
    }

    navigationAllowedRef.current = true;
    blocker.proceed();
  }

  function cancelBlockedNavigation() {
    if (blocker.state === "blocked") {
      blocker.reset();
    }
  }

  return {
    isNavigationBlocked: blocker.state === "blocked",
    allowNavigation,
    continueBlockedNavigation,
    cancelBlockedNavigation,
  };
}
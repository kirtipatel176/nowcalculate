"use client";

import { useEffect } from "react";

interface UseSearchShortcutOptions {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tagName = target.tagName;
  if (tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT") {
    return true;
  }
  return target.isContentEditable;
}

export function useSearchShortcut({ isOpen, onOpen, onClose }: UseSearchShortcutOptions): void {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        // Do not intercept Ctrl/Cmd+K while typing in calculator inputs unless search is already open
        if (!isOpen && isEditableElement(event.target)) {
          return;
        }
        event.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          onOpen();
        }
        return;
      }

      if (event.key === "Escape" && isOpen) {
        event.preventDefault();
        onClose();
      }
    }

    function handleOpenEvent() {
      onOpen();
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("500tools:open-search", handleOpenEvent);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("500tools:open-search", handleOpenEvent);
    };
  }, [isOpen, onOpen, onClose]);
}

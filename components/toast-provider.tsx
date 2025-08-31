"use client";

import { useDashboardStore } from "@/lib/store";
import { Toast } from "@/components/ui/toast";

export function ToastProvider() {
  const { toastMessage, toastType, hideToast } = useDashboardStore();

  if (!toastMessage || !toastType) {
    return null;
  }

  return <Toast message={toastMessage} type={toastType} onClose={hideToast} />;
}

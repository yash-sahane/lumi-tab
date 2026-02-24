"use client";

import { useCallback, useMemo, useState } from "react";
import { useAuthStore } from "@/stores";
import type { PlanType } from "@/types";

const PLAN_RANK: Record<PlanType, number> = {
  BASIC: 0,
  PRO: 1,
  CUSTOM: 2,
};

const CARD_LIMITS: Record<PlanType, number> = {
  BASIC: 1,
  PRO: 5,
  CUSTOM: 100,
};

export function usePlanGate() {
  const { user } = useAuthStore();
  const [upgradeReason, setUpgradeReason] = useState<string | null>(null);

  const currentPlan: PlanType = user?.planType || "BASIC";
  const currentRank = PLAN_RANK[currentPlan];

  const canAccess = useCallback(
    (requiredPlan: PlanType): boolean => {
      return currentRank >= PLAN_RANK[requiredPlan];
    },
    [currentRank],
  );

  const cardLimit = useMemo(() => CARD_LIMITS[currentPlan], [currentPlan]);

  const isPro = currentRank >= PLAN_RANK.PRO;
  const isCustom = currentRank >= PLAN_RANK.CUSTOM;

  /** Opens the inline upgrade dialog without navigating away */
  const promptUpgrade = useCallback((reason?: string) => {
    setUpgradeReason(reason || "Unlock Pro features");
  }, []);

  const closeUpgradeDialog = useCallback(() => {
    setUpgradeReason(null);
  }, []);

  return {
    currentPlan,
    canAccess,
    cardLimit,
    isPro,
    isCustom,
    promptUpgrade,
    /** The reason string when the upgrade dialog should be open, null when closed */
    upgradeReason,
    closeUpgradeDialog,
  };
}

import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./auth";
import { prisma } from "../config/database";
import { ApiResponse } from "../utils";
import type { PlanType } from "@prisma/client";

// Plan hierarchy
const PLAN_HIERARCHY: Record<PlanType, number> = {
  BASIC: 0,
  PRO: 1,
  CUSTOM: 2,
};

/**
 * Middleware that checks if the user's plan meets the minimum required plan.
 * Must be used AFTER the authenticate middleware.
 */
export function requirePlan(minimumPlan: PlanType) {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    if (!req.user) {
      ApiResponse.unauthorized(res, "Authentication required");
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { planType: true },
    });

    if (!user) {
      ApiResponse.unauthorized(res, "User not found");
      return;
    }

    const userRank = PLAN_HIERARCHY[user.planType];
    const requiredRank = PLAN_HIERARCHY[minimumPlan];

    if (userRank < requiredRank) {
      ApiResponse.forbidden(
        res,
        `This feature requires a ${minimumPlan} plan or higher. Please upgrade your plan.`,
      );
      return;
    }

    next();
  };
}

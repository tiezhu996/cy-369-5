import { Injectable } from "@nestjs/common";
import { financeData, allOrders, weeklyStats, financeSummary, unpaidOrders } from "./finance.data";
import type { FinanceResponse, Order, WeeklyStats, FinanceSummary } from "./finance.data";

@Injectable()
export class FinanceService {
  getFinanceData(): FinanceResponse {
    return financeData;
  }

  getSummary(): FinanceSummary {
    return financeSummary;
  }

  getWeeklyStats(): WeeklyStats[] {
    return weeklyStats;
  }

  getUnpaidOrders(): Order[] {
    return unpaidOrders;
  }

  getAllOrders(): Order[] {
    return allOrders;
  }

  getOrdersByType(type: string): Order[] {
    return allOrders.filter((o) => o.type === type);
  }

  getOrdersByStatus(status: string): Order[] {
    return allOrders.filter((o) => o.status === status);
  }
}

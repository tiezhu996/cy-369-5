import { Controller, Get, Param } from "@nestjs/common";
import { FinanceService } from "./finance.service";

@Controller()
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  @Get("finance")
  finance() {
    return this.financeService.getFinanceData();
  }

  @Get("api/finance")
  apiFinance() {
    return this.financeService.getFinanceData();
  }

  @Get("finance/summary")
  summary() {
    return this.financeService.getSummary();
  }

  @Get("api/finance/summary")
  apiSummary() {
    return this.financeService.getSummary();
  }

  @Get("finance/weekly")
  weekly() {
    return this.financeService.getWeeklyStats();
  }

  @Get("api/finance/weekly")
  apiWeekly() {
    return this.financeService.getWeeklyStats();
  }

  @Get("finance/unpaid")
  unpaid() {
    return this.financeService.getUnpaidOrders();
  }

  @Get("api/finance/unpaid")
  apiUnpaid() {
    return this.financeService.getUnpaidOrders();
  }

  @Get("finance/orders")
  orders() {
    return this.financeService.getAllOrders();
  }

  @Get("api/finance/orders")
  apiOrders() {
    return this.financeService.getAllOrders();
  }

  @Get("finance/orders/type/:type")
  ordersByType(@Param("type") type: string) {
    return this.financeService.getOrdersByType(type);
  }

  @Get("api/finance/orders/type/:type")
  apiOrdersByType(@Param("type") type: string) {
    return this.financeService.getOrdersByType(type);
  }

  @Get("finance/orders/status/:status")
  ordersByStatus(@Param("status") status: string) {
    return this.financeService.getOrdersByStatus(status);
  }

  @Get("api/finance/orders/status/:status")
  apiOrdersByStatus(@Param("status") status: string) {
    return this.financeService.getOrdersByStatus(status);
  }
}

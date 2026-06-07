import { Module } from "@nestjs/common";
import { OverviewController } from "./overview/overview.controller";
import { OverviewService } from "./overview/overview.service";
import { FinanceController } from "./finance/finance.controller";
import { FinanceService } from "./finance/finance.service";
import { AppLogger } from "./common/app.logger";

@Module({
  controllers: [OverviewController, FinanceController],
  providers: [OverviewService, FinanceService, AppLogger],
})
export class AppModule {}

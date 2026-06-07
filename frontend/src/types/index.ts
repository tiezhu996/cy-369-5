export interface FeatureItem {
  id: number;
  title: string;
  description: string;
  status: string;
  metric: string;
}

export interface KpiItem {
  label: string;
  value: string;
  trend: string;
  tone: string;
}

export interface OperationRecord {
  key: string;
  name: string;
  owner: string;
  status: string;
  metric: string;
  priority: string;
}

export interface OverviewResponse {
  appName: string;
  appCode: string;
  description: string;
  features: FeatureItem[];
  kpis: KpiItem[];
  records: OperationRecord[];
}

export type OrderType = "campsite" | "equipment" | "activity";
export type PaymentStatus = "paid" | "unpaid" | "partial";

export interface Order {
  id: string;
  orderNo: string;
  type: OrderType;
  typeLabel: string;
  customerName: string;
  customerPhone: string;
  itemName: string;
  amount: number;
  paidAmount: number;
  unpaidAmount: number;
  status: PaymentStatus;
  statusLabel: string;
  orderDate: string;
  checkinDate?: string;
  checkoutDate?: string;
  days?: number;
  remark?: string;
}

export interface WeeklyStats {
  weekKey: string;
  weekLabel: string;
  startDate: string;
  endDate: string;
  campsiteIncome: number;
  equipmentIncome: number;
  activityIncome: number;
  totalIncome: number;
  campsiteUnpaid: number;
  equipmentUnpaid: number;
  activityUnpaid: number;
  totalUnpaid: number;
  orderCount: number;
  unpaidOrderCount: number;
}

export interface FinanceSummary {
  totalIncome: number;
  totalUnpaid: number;
  thisWeekIncome: number;
  thisWeekUnpaid: number;
  monthlyIncome: number;
  monthlyUnpaid: number;
  overdueCount: number;
  overdueAmount: number;
}

export interface FinanceResponse {
  summary: FinanceSummary;
  weeklyStats: WeeklyStats[];
  unpaidOrders: Order[];
  allOrders: Order[];
}

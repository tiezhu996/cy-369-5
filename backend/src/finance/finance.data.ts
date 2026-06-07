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

const orderTemplates = [
  { type: "campsite" as OrderType, typeLabel: "营位预约", items: [
    { name: "帐篷区A-01", basePrice: 180 },
    { name: "帐篷区A-03", basePrice: 180 },
    { name: "帐篷区B-02", basePrice: 220 },
    { name: "房车区C-01", basePrice: 380 },
    { name: "房车区C-05", basePrice: 380 },
    { name: "木屋区D-02", basePrice: 580 },
    { name: "木屋区D-04", basePrice: 580 },
    { name: "豪华帐篷E-01", basePrice: 420 },
  ]},
  { type: "equipment" as OrderType, typeLabel: "装备租赁", items: [
    { name: "双人帐篷套装", basePrice: 120 },
    { name: "睡袋（成人）", basePrice: 40 },
    { name: "睡袋（儿童）", basePrice: 30 },
    { name: "野营炊具套装", basePrice: 80 },
    { name: "折叠桌椅套装", basePrice: 60 },
    { name: "天幕", basePrice: 100 },
    { name: "防潮垫", basePrice: 25 },
    { name: "露营灯", basePrice: 15 },
  ]},
  { type: "activity" as OrderType, typeLabel: "活动报名", items: [
    { name: "篝火晚会", basePrice: 68 },
    { name: "星空观测导赏", basePrice: 88 },
    { name: "户外电影", basePrice: 38 },
    { name: "徒步探险", basePrice: 128 },
    { name: "攀岩体验", basePrice: 168 },
    { name: "亲子手工坊", basePrice: 58 },
  ]},
];

const customers = [
  { name: "张伟", phone: "138****1234" },
  { name: "李娜", phone: "139****5678" },
  { name: "王芳", phone: "136****9012" },
  { name: "刘强", phone: "137****3456" },
  { name: "陈静", phone: "135****7890" },
  { name: "赵磊", phone: "133****2345" },
  { name: "孙丽", phone: "132****6789" },
  { name: "周明", phone: "131****0123" },
  { name: "吴涛", phone: "130****4567" },
  { name: "郑雪", phone: "188****8901" },
  { name: "马超", phone: "189****2345" },
  { name: "杨洋", phone: "186****6789" },
];

function getDateWeeksAgo(weeksAgo: number, dayOffset: number): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - weeksAgo * 7 - dayOffset);
  return date.toISOString().split("T")[0];
}

function getWeekKey(dateStr: string): string {
  const date = new Date(dateStr);
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
  const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  return `${date.getFullYear()}-W${String(weekNumber).padStart(2, "0")}`;
}

function getWeekRange(dateStr: string): { startDate: string; endDate: string; weekLabel: string } {
  const date = new Date(dateStr);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(date.setDate(diff));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const weekNum = getWeekKey(dateStr).split("-W")[1];
  return {
    startDate: monday.toISOString().split("T")[0],
    endDate: sunday.toISOString().split("T")[0],
    weekLabel: `${monday.getFullYear()}年第${parseInt(weekNum)}周`,
  };
}

function generateOrders(): Order[] {
  const orders: Order[] = [];
  let orderId = 1;

  for (let week = 7; week >= 0; week--) {
    const daysInWeek = week === 0 ? Math.min(new Date().getDay() || 7, 7) : 7;
    const orderCount = 4 + Math.floor(Math.random() * 5);

    for (let i = 0; i < orderCount; i++) {
      const dayOffset = Math.floor(Math.random() * daysInWeek);
      const orderDate = getDateWeeksAgo(week, dayOffset);
      const template = orderTemplates[Math.floor(Math.random() * orderTemplates.length)];
      const item = template.items[Math.floor(Math.random() * template.items.length)];
      const customer = customers[Math.floor(Math.random() * customers.length)];

      let days = 1;
      let amount = item.basePrice;
      let checkinDate: string | undefined;
      let checkoutDate: string | undefined;

      if (template.type === "campsite") {
        days = 1 + Math.floor(Math.random() * 4);
        amount = item.basePrice * days;
        checkinDate = orderDate;
        const co = new Date(orderDate);
        co.setDate(co.getDate() + days);
        checkoutDate = co.toISOString().split("T")[0];
      } else if (template.type === "equipment") {
        days = 1 + Math.floor(Math.random() * 3);
        amount = item.basePrice * days;
      }

      const isUnpaid = Math.random() < 0.25;
      const isPartial = !isUnpaid && Math.random() < 0.1;
      let status: PaymentStatus = "paid";
      let paidAmount = amount;
      let unpaidAmount = 0;
      let statusLabel = "已结清";

      if (isUnpaid && week < 6) {
        status = "unpaid";
        paidAmount = 0;
        unpaidAmount = amount;
        statusLabel = "未付款";
      } else if (isPartial && week < 4) {
        status = "partial";
        paidAmount = Math.floor(amount * 0.5);
        unpaidAmount = amount - paidAmount;
        statusLabel = "部分付款";
      }

      const order: Order = {
        id: `FIN-${String(orderId).padStart(4, "0")}`,
        orderNo: `ORD${new Date(orderDate).getFullYear()}${String(orderId).padStart(6, "0")}`,
        type: template.type,
        typeLabel: template.typeLabel,
        customerName: customer.name,
        customerPhone: customer.phone,
        itemName: item.name,
        amount,
        paidAmount,
        unpaidAmount,
        status,
        statusLabel,
        orderDate,
        checkinDate,
        checkoutDate,
        days: template.type !== "activity" ? days : undefined,
        remark: unpaidAmount > 0 ? "请及时联系客户追款" : undefined,
      };

      orders.push(order);
      orderId++;
    }
  }

  return orders.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
}

export const allOrders = generateOrders();

export function calculateWeeklyStats(orders: Order[]): WeeklyStats[] {
  const weekMap = new Map<string, WeeklyStats>();

  orders.forEach((order) => {
    const weekKey = getWeekKey(order.orderDate);
    const range = getWeekRange(order.orderDate);

    if (!weekMap.has(weekKey)) {
      weekMap.set(weekKey, {
        weekKey,
        weekLabel: range.weekLabel,
        startDate: range.startDate,
        endDate: range.endDate,
        campsiteIncome: 0,
        equipmentIncome: 0,
        activityIncome: 0,
        totalIncome: 0,
        campsiteUnpaid: 0,
        equipmentUnpaid: 0,
        activityUnpaid: 0,
        totalUnpaid: 0,
        orderCount: 0,
        unpaidOrderCount: 0,
      });
    }

    const stats = weekMap.get(weekKey)!;
    stats.orderCount++;

    if (order.type === "campsite") {
      stats.campsiteIncome += order.paidAmount;
      stats.campsiteUnpaid += order.unpaidAmount;
    } else if (order.type === "equipment") {
      stats.equipmentIncome += order.paidAmount;
      stats.equipmentUnpaid += order.unpaidAmount;
    } else if (order.type === "activity") {
      stats.activityIncome += order.paidAmount;
      stats.activityUnpaid += order.unpaidAmount;
    }

    stats.totalIncome += order.paidAmount;
    stats.totalUnpaid += order.unpaidAmount;

    if (order.unpaidAmount > 0) {
      stats.unpaidOrderCount++;
    }
  });

  return Array.from(weekMap.values()).sort((a, b) => b.weekKey.localeCompare(a.weekKey));
}

export function calculateSummary(orders: Order[], weeklyStats: WeeklyStats[]): FinanceSummary {
  const totalIncome = orders.reduce((sum, o) => sum + o.paidAmount, 0);
  const totalUnpaid = orders.reduce((sum, o) => sum + o.unpaidAmount, 0);

  const currentWeekKey = getWeekKey(new Date().toISOString().split("T")[0]);
  const currentWeek = weeklyStats.find((w) => w.weekKey === currentWeekKey);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
  const monthlyOrders = orders.filter((o) => o.orderDate >= monthStart);
  const monthlyIncome = monthlyOrders.reduce((sum, o) => sum + o.paidAmount, 0);
  const monthlyUnpaid = monthlyOrders.reduce((sum, o) => sum + o.unpaidAmount, 0);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const overdueOrders = orders.filter(
    (o) => o.unpaidAmount > 0 && new Date(o.orderDate) < thirtyDaysAgo
  );

  return {
    totalIncome,
    totalUnpaid,
    thisWeekIncome: currentWeek?.totalIncome || 0,
    thisWeekUnpaid: currentWeek?.totalUnpaid || 0,
    monthlyIncome,
    monthlyUnpaid,
    overdueCount: overdueOrders.length,
    overdueAmount: overdueOrders.reduce((sum, o) => sum + o.unpaidAmount, 0),
  };
}

export const unpaidOrders = allOrders.filter((o) => o.unpaidAmount > 0);
export const weeklyStats = calculateWeeklyStats(allOrders);
export const financeSummary = calculateSummary(allOrders, weeklyStats);

export const financeData: FinanceResponse = {
  summary: financeSummary,
  weeklyStats,
  unpaidOrders,
  allOrders,
};

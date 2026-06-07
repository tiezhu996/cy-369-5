import { useState, useEffect } from "react";
import { Table, Tag, Typography, Card, Row, Col, Statistic, Alert, Space, Progress } from "antd";
import { WarningOutlined, MoneyCollectOutlined, DollarOutlined, ClockCircleOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { fetchFinance } from "../api/client";
import { REQUEST_MESSAGES } from "../constants/messages";
import { createFallbackFinance } from "../state/dashboard";
import type { FinanceResponse, Order, WeeklyStats } from "../types";

const { Title } = Typography;

function formatCurrency(amount: number): string {
  return `¥${amount.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function getDaysOverdue(orderDate: string): number {
  const order = new Date(orderDate);
  const now = new Date();
  const diffTime = now.getTime() - order.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

function getStatusColor(status: string): string {
  switch (status) {
    case "paid":
      return "success";
    case "partial":
      return "warning";
    case "unpaid":
      return "error";
    default:
      return "default";
  }
}

interface FinancePageProps {
  financeData?: FinanceResponse;
}

export function FinancePage({ financeData: externalData }: FinancePageProps) {
  const [finance, setFinance] = useState<FinanceResponse>(externalData || createFallbackFinance());
  const [notice, setNotice] = useState(externalData ? "后端服务已联通，当前展示实时接口数据。" : REQUEST_MESSAGES.financeFallback);

  useEffect(() => {
    if (externalData) return;

    fetchFinance()
      .then((payload) => {
        setFinance(payload);
        setNotice("后端服务已联通，当前展示实时接口数据。");
      })
      .catch(() => setNotice(REQUEST_MESSAGES.financeFallback));
  }, [externalData]);

  const { summary, weeklyStats, unpaidOrders } = finance;

  const weeklyColumns: ColumnsType<WeeklyStats> = [
    {
      title: "时间",
      dataIndex: "weekLabel",
      key: "weekLabel",
      width: 140,
      render: (text, record) => (
        <div>
          <div style={{ fontWeight: 600 }}>{text}</div>
          <div style={{ fontSize: 12, color: "#8c796f" }}>
            {record.startDate} ~ {record.endDate}
          </div>
        </div>
      ),
    },
    {
      title: "营位收入",
      dataIndex: "campsiteIncome",
      key: "campsiteIncome",
      width: 120,
      align: "right",
      render: (value) => <span style={{ fontWeight: 500 }}>{formatCurrency(value)}</span>,
    },
    {
      title: "装备租赁收入",
      dataIndex: "equipmentIncome",
      key: "equipmentIncome",
      width: 130,
      align: "right",
      render: (value) => <span style={{ fontWeight: 500 }}>{formatCurrency(value)}</span>,
    },
    {
      title: "活动报名费",
      dataIndex: "activityIncome",
      key: "activityIncome",
      width: 120,
      align: "right",
      render: (value) => <span style={{ fontWeight: 500 }}>{formatCurrency(value)}</span>,
    },
    {
      title: "本周总收入",
      dataIndex: "totalIncome",
      key: "totalIncome",
      width: 130,
      align: "right",
      render: (value, record) => (
        <div>
          <div style={{ fontWeight: 700, color: "#3d6b72" }}>{formatCurrency(value)}</div>
          {record.totalUnpaid > 0 && (
            <div style={{ fontSize: 12, color: "#b14f3b" }}>
              未结: {formatCurrency(record.totalUnpaid)}
            </div>
          )}
        </div>
      ),
    },
    {
      title: "订单数",
      dataIndex: "orderCount",
      key: "orderCount",
      width: 80,
      align: "center",
      render: (value, record) => (
        <div>
          <div>{value}</div>
          {record.unpaidOrderCount > 0 && (
            <Tag color="error" style={{ marginTop: 4 }}>
              {record.unpaidOrderCount} 单未结
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: "收入构成",
      key: "breakdown",
      width: 180,
      render: (_, record) => {
        const total = record.campsiteIncome + record.equipmentIncome + record.activityIncome;
        if (total === 0) return <span style={{ color: "#ccc" }}>暂无数据</span>;
        const campsitePct = Math.round((record.campsiteIncome / total) * 100);
        const equipmentPct = Math.round((record.equipmentIncome / total) * 100);
        const activityPct = 100 - campsitePct - equipmentPct;
        return (
          <div style={{ width: "100%" }}>
            <div style={{ display: "flex", gap: 8, fontSize: 11, marginBottom: 4 }}>
              <span style={{ color: "#b14f3b" }}>营位 {campsitePct}%</span>
              <span style={{ color: "#3d6b72" }}>装备 {equipmentPct}%</span>
              <span style={{ color: "#8b7355" }}>活动 {activityPct}%</span>
            </div>
            <div style={{ display: "flex", height: 8, borderRadius: 4, overflow: "hidden" }}>
              <div style={{ width: `${campsitePct}%`, background: "#b14f3b" }} />
              <div style={{ width: `${equipmentPct}%`, background: "#3d6b72" }} />
              <div style={{ width: `${activityPct}%`, background: "#8b7355" }} />
            </div>
          </div>
        );
      },
    },
  ];

  const unpaidColumns: ColumnsType<Order> = [
    {
      title: "订单号",
      dataIndex: "orderNo",
      key: "orderNo",
      width: 160,
      render: (text, record) => (
        <div>
          <div style={{ fontFamily: "monospace", fontWeight: 600 }}>{text}</div>
          <Tag color={getStatusColor(record.status)} style={{ marginTop: 4 }}>
            {record.statusLabel}
          </Tag>
        </div>
      ),
    },
    {
      title: "类型",
      dataIndex: "typeLabel",
      key: "typeLabel",
      width: 100,
      render: (text, record) => (
        <Tag color={record.type === "campsite" ? "red" : record.type === "equipment" ? "cyan" : "gold"}>
          {text}
        </Tag>
      ),
    },
    {
      title: "项目",
      dataIndex: "itemName",
      key: "itemName",
      render: (text, record) => (
        <div>
          <div style={{ fontWeight: 500 }}>{text}</div>
          {record.checkinDate && (
            <div style={{ fontSize: 12, color: "#8c796f" }}>
              {record.checkinDate} ~ {record.checkoutDate} ({record.days}天)
            </div>
          )}
        </div>
      ),
    },
    {
      title: "客户",
      dataIndex: "customerName",
      key: "customerName",
      width: 120,
      render: (text, record) => (
        <div>
          <div>{text}</div>
          <div style={{ fontSize: 12, color: "#8c796f" }}>{record.customerPhone}</div>
        </div>
      ),
    },
    {
      title: "订单金额",
      dataIndex: "amount",
      key: "amount",
      width: 110,
      align: "right",
      render: (value) => <span style={{ fontWeight: 500 }}>{formatCurrency(value)}</span>,
    },
    {
      title: "已付",
      dataIndex: "paidAmount",
      key: "paidAmount",
      width: 100,
      align: "right",
      render: (value) => <span style={{ color: "#3d6b72" }}>{formatCurrency(value)}</span>,
    },
    {
      title: "未结",
      dataIndex: "unpaidAmount",
      key: "unpaidAmount",
      width: 110,
      align: "right",
      render: (value) => (
        <span style={{ color: "#b14f3b", fontWeight: 700 }}>{formatCurrency(value)}</span>
      ),
    },
    {
      title: "下单时间",
      dataIndex: "orderDate",
      key: "orderDate",
      width: 110,
      render: (date) => {
        const days = getDaysOverdue(date);
        return (
          <div>
            <div>{date}</div>
            {days > 7 && (
              <Tag color={days > 30 ? "error" : "warning"} style={{ marginTop: 4 }}>
                <ClockCircleOutlined /> 逾期 {days} 天
              </Tag>
            )}
          </div>
        );
      },
    },
    {
      title: "操作",
      key: "action",
      width: 100,
      render: (_, record) => (
        <Space>
          <a style={{ color: "#b14f3b", fontWeight: 500 }}>
            <MoneyCollectOutlined /> 催款
          </a>
          {record.remark && (
            <div style={{ fontSize: 11, color: "#b14f3b", marginTop: 4 }}>{record.remark}</div>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="finance-page">
      <span className="pill">{notice}</span>
      <Title level={2} style={{ marginTop: 16 }}>财务汇总</Title>
      <p style={{ color: "#8c796f", marginBottom: 24 }}>
        按周统计营位收入、装备租赁收入和活动报名费，未结订单实时提醒追款。
      </p>

      {summary.overdueCount > 0 && (
        <Alert
          message={`有 ${summary.overdueCount} 笔订单逾期超过30天未结`}
          description={`逾期金额合计 ${formatCurrency(summary.overdueAmount)}，请尽快联系客户追款。`}
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          style={{ marginBottom: 24 }}
        />
      )}

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} md={6}>
          <Card className="finance-card">
            <Statistic
              title={<span style={{ color: "#8c796f" }}>累计总收入</span>}
              value={summary.totalIncome}
              precision={2}
              prefix={<DollarOutlined />}
              suffix="元"
              valueStyle={{ color: "#3d6b72" }}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="finance-card">
            <Statistic
              title={<span style={{ color: "#8c796f" }}>累计未结</span>}
              value={summary.totalUnpaid}
              precision={2}
              prefix={<WarningOutlined />}
              suffix="元"
              valueStyle={{ color: "#b14f3b" }}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="finance-card">
            <Statistic
              title={<span style={{ color: "#8c796f" }}>本周收入</span>}
              value={summary.thisWeekIncome}
              precision={2}
              prefix={<MoneyCollectOutlined />}
              suffix="元"
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="finance-card">
            <Statistic
              title={<span style={{ color: "#8c796f" }}>本月未结</span>}
              value={summary.monthlyUnpaid}
              precision={2}
              prefix={<ClockCircleOutlined />}
              suffix="元"
              valueStyle={{ color: "#fa8c16" }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="收入趋势" className="work-panel" style={{ marginBottom: 24 }}>
        <Table
          columns={weeklyColumns}
          dataSource={weeklyStats}
          rowKey="weekKey"
          pagination={false}
          scroll={{ x: 900 }}
        />
      </Card>

      <Card
        title={
          <Space>
            <span>待追款订单</span>
            <Tag color="error" style={{ marginLeft: 8 }}>
              {unpaidOrders.length} 单
            </Tag>
          </Space>
        }
        className="work-panel"
        extra={<a style={{ color: "#b14f3b" }}>导出追款名单</a>}
      >
        <Table
          columns={unpaidColumns}
          dataSource={unpaidOrders}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          scroll={{ x: 1100 }}
        />
      </Card>
    </div>
  );
}

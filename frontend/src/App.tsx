import { useEffect, useState, useCallback } from "react";
import { Button, ConfigProvider, Layout, Typography, theme, Menu } from "antd";
import { ApiOutlined, HomeOutlined, MoneyCollectOutlined, AppstoreOutlined, BarChartOutlined } from "@ant-design/icons";
import { fetchOverview } from "./api/client";
import { APP_CODE, APP_NAME, APP_THEME } from "./constants/app";
import { REQUEST_MESSAGES } from "./constants/messages";
import { createFallbackOverview } from "./state/dashboard";
import type { OverviewResponse } from "./types";
import { routes } from "./routes";
import { FeatureStrip } from "./components/FeatureStrip";
import { MetricGrid } from "./components/MetricGrid";
import { OperationsTable } from "./components/OperationsTable";
import { FinancePage } from "./components/FinancePage";
import { PlaceholderPage } from "./components/PlaceholderPage";

const { Header, Content } = Layout;
const { Title } = Typography;

const menuItems = [
  { key: "/", icon: <HomeOutlined />, label: "运营总览" },
  { key: "/finance", icon: <MoneyCollectOutlined />, label: "财务汇总" },
  { key: "/resources", icon: <AppstoreOutlined />, label: "资源管理" },
  { key: "/analytics", icon: <BarChartOutlined />, label: "数据分析" },
];

function getCurrentPath(): string {
  const hash = window.location.hash.replace("#", "");
  return hash || "/";
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(getCurrentPath());
  const [overview, setOverview] = useState<OverviewResponse>(createFallbackOverview());
  const [notice, setNotice] = useState(REQUEST_MESSAGES.overviewFallback);

  const handleHashChange = useCallback(() => {
    setCurrentPath(getCurrentPath());
  }, []);

  useEffect(() => {
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [handleHashChange]);

  useEffect(() => {
    fetchOverview()
      .then((payload) => {
        setOverview(payload);
        setNotice("后端服务已联通，当前展示实时接口数据。");
      })
      .catch(() => setNotice(REQUEST_MESSAGES.overviewFallback));
  }, []);

  const handleMenuClick = ({ key }: { key: string }) => {
    window.location.hash = key;
    setCurrentPath(key);
  };

  const renderPage = () => {
    switch (currentPath) {
      case "/":
        return (
          <>
            <section className="lead-grid">
              <article className="hero-panel">
                <span className="pill">{notice}</span>
                <Title level={2}>{overview.appName}</Title>
                <p>{overview.description}</p>
              </article>
              <MetricGrid items={overview.kpis} />
            </section>
            <FeatureStrip items={overview.features} />
            <section className="work-panel">
              <Title level={3}>运营任务流</Title>
              <OperationsTable records={overview.records} />
            </section>
          </>
        );
      case "/finance":
        return <FinancePage />;
      case "/resources":
        return (
          <PlaceholderPage
            title="资源管理"
            description="营位、装备、活动等资源的统一管理平台。支持营位状态维护、装备库存管理、活动日程安排等功能。"
          />
        );
      case "/analytics":
        return (
          <PlaceholderPage
            title="数据分析"
            description="多维度运营数据分析与可视化。包含客流趋势分析、收入构成分析、用户画像分析等智能报表。"
          />
        );
      default:
        return (
          <PlaceholderPage
            title="页面不存在"
            description="您访问的页面不存在，请检查地址是否正确。"
          />
        );
    }
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: APP_THEME.accent,
          colorText: APP_THEME.ink,
          colorBgBase: APP_THEME.paper,
          borderRadius: 8,
        },
      }}
    >
      <Layout className="app-shell">
        <Header className="topbar">
          <div className="brand-block">
            <span className="brand-code">{APP_CODE}</span>
            <h1 className="brand-title">{APP_NAME}</h1>
          </div>
          <div className="header-actions">
            <Menu
              mode="horizontal"
              selectedKeys={[currentPath]}
              items={menuItems}
              onClick={handleMenuClick}
              className="nav-menu"
              style={{ background: "transparent", borderBottom: "none" }}
            />
            <Button type="primary" icon={<ApiOutlined />} href={REQUEST_MESSAGES.healthPath} target="_blank">
              API Health
            </Button>
          </div>
        </Header>
        <Content className="workspace">
          {renderPage()}
        </Content>
      </Layout>
    </ConfigProvider>
  );
}

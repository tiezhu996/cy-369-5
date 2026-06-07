import { Typography } from "antd";
import { ConstructionOutlined } from "@ant-design/icons";

const { Title } = Typography;

interface PlaceholderPageProps {
  title: string;
  description?: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="placeholder-page">
      <span className="pill">功能建设中</span>
      <div style={{ textAlign: "center", padding: "80px 20px" }}>
        <ConstructionOutlined style={{ fontSize: 64, color: "#b14f3b", marginBottom: 24 }} />
        <Title level={3} style={{ marginBottom: 16 }}>{title}</Title>
        <p style={{ color: "#8c796f", maxWidth: 500, margin: "0 auto", lineHeight: 1.8 }}>
          {description || "该功能模块正在紧张开发中，敬请期待。"}
        </p>
      </div>
    </div>
  );
}

/** 应用根组件 — 科研平台风格布局：暗色侧边栏 + 白色内容区 */
import React from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { Layout, Menu, Typography, ConfigProvider, theme, Space } from 'antd';
import {
  ExperimentOutlined,
  BookOutlined,
  HistoryOutlined,
  DashboardOutlined,
} from '@ant-design/icons';
import zhCN from 'antd/locale/zh_CN';
import HomePromptBuilder from './pages/HomePromptBuilder';
import TemplateLibrary from './pages/TemplateLibrary';
import HistoryPage from './pages/HistoryPage';

const { Sider, Content, Header } = Layout;
const { Text } = Typography;

// ─── 侧边栏导航配置 ───
const NAV_ITEMS = [
  { key: '/', icon: <ExperimentOutlined />, label: 'Prompt 工作台' },
  { key: '/templates', icon: <BookOutlined />, label: '模板知识库' },
  { key: '/history', icon: <HistoryOutlined />, label: '实验记录' },
];

/** 内部布局组件 */
function AppLayout() {
  const location = useLocation();
  const currentPath = location.pathname === '/' ? '/' : `/${location.pathname.split('/')[1]}`;

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* ─── 暗色侧边栏 ─── */}
      <Sider
        width={240}
        style={{
          background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
          borderRight: '1px solid #1e293b',
          boxShadow: '2px 0 24px rgba(0,0,0,0.15)',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 20,
        }}
      >
        {/* Logo 区域 */}
        <div style={{
          padding: '28px 24px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          marginBottom: 8,
        }}>
          <Space align="center" size={12}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(99,102,241,0.35)',
            }}>
              <ExperimentOutlined style={{ fontSize: 20, color: '#fff' }} />
            </div>
            <div>
              <Text strong style={{ color: '#f1f5f9', fontSize: 16, letterSpacing: 0.5, display: 'block', lineHeight: 1.3 }}>
                Prompt Lab
              </Text>
              <Text style={{ color: '#64748b', fontSize: 11, letterSpacing: 0.3 }}>
                可视化实验平台
              </Text>
            </div>
          </Space>
        </div>

        {/* 导航菜单 */}
        <Menu
          mode="inline"
          selectedKeys={[currentPath]}
          items={NAV_ITEMS.map((item) => ({
            key: item.key,
            icon: item.icon,
            label: <NavLink to={item.key}>{item.label}</NavLink>,
          }))}
          style={{
            background: 'transparent',
            borderInlineEnd: 'none',
            padding: '8px 12px',
            fontWeight: 500,
          }}
          theme="dark"
        />

        {/* 底部信息 */}
        <div style={{
          position: 'absolute',
          bottom: 20, left: 24, right: 24,
          padding: '14px 16px',
          borderRadius: 10,
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.05)',
        }}>
          <Text style={{ color: '#64748b', fontSize: 11, display: 'block', marginBottom: 4 }}>
            支持模型
          </Text>
          <Space size={[4, 4]} wrap>
            {['GPT-4o', 'Claude 4', 'DeepSeek', 'Gemini', '豆包', '通义千问', '文心一言', 'Kimi'].map((m) => (
              <span key={m} style={{
                padding: '2px 8px', borderRadius: 4,
                background: 'rgba(99,102,241,0.15)',
                color: '#a5b4fc', fontSize: 10, fontWeight: 500,
              }}>
                {m}
              </span>
            ))}
          </Space>
        </div>
      </Sider>

      {/* ─── 右侧内容区域 ─── */}
      <Layout style={{ marginLeft: 240, background: '#f8fafc', minHeight: '100vh' }}>
        {/* 顶部 Bar */}
        <Header style={{
          background: '#fff',
          borderBottom: '1px solid #e2e8f0',
          padding: '0 32px',
          height: 52,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          boxShadow: '0 1px 4px rgba(0,0,0,0.02)',
        }}>
          <Space>
            <DashboardOutlined style={{ color: '#6366f1', fontSize: 16 }} />
            <Text style={{ color: '#334155', fontSize: 13, fontWeight: 500 }}>
              Prompt Engineering Laboratory
            </Text>
          </Space>
          <Space>
            <Text style={{ color: '#94a3b8', fontSize: 12 }}>
              v1.0.0 · 结构化 Prompt 实验平台
            </Text>
          </Space>
        </Header>

        {/* 主内容 */}
        <Content style={{ minHeight: 'calc(100vh - 52px)' }}>
          <Routes>
            <Route path="/" element={<HomePromptBuilder />} />
            <Route path="/templates" element={<TemplateLibrary />} />
            <Route path="/history" element={<HistoryPage />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

export default function App() {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 8,
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif",
          fontSize: 14,
          colorBgContainer: '#ffffff',
          colorBorderSecondary: '#e8ecf1',
        },
        components: {
          Table: {
            headerBg: '#f8fafc',
            headerColor: '#475569',
            rowHoverBg: '#f1f5f9',
            borderColor: '#e8ecf1',
          },
          Card: {
            paddingLG: 24,
          },
          Menu: {
            darkItemBg: 'transparent',
            darkItemSelectedBg: 'rgba(99,102,241,0.15)',
            darkItemSelectedColor: '#a5b4fc',
          },
        },
      }}
    >
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </ConfigProvider>
  );
}

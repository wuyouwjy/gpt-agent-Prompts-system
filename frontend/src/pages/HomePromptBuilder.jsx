/** 首页 — Prompt 实验工作台（科研平台风格） */
import React, { useRef } from 'react';
import { Layout, Typography, Space, Card, Tag, Divider, message, Row, Col, Statistic, Button } from 'antd';
import {
  ExperimentOutlined, ThunderboltOutlined, CheckCircleOutlined,
  RocketOutlined, DatabaseOutlined, ClockCircleOutlined, CopyOutlined,
} from '@ant-design/icons';
import PromptForm from '../components/PromptForm';
import { usePromptBuilder } from '../hooks/usePromptBuilder';
import { copyToClipboard } from '../utils/copyToClipboard';

const { Content } = Layout;
const { Text, Title } = Typography;

export default function HomePromptBuilder() {
  const {
    formData,
    generatedPrompt,
    optimizationNotes,
    modelStrategy,
    method,
    loading,
    updateField,
    handleGenerate,
    handleAutoComplete,
    handleAutoCompleteContext,
    handleAutoCompleteConstraints,
    handleReset,
  } = usePromptBuilder();

  const resultRef = useRef(null);

  /** 复制生成的 Prompt */
  const handleCopy = async () => {
    if (!generatedPrompt) {
      message.warning('请先生成 Prompt');
      return;
    }
    const success = await copyToClipboard(generatedPrompt);
    if (success) {
      message.success('已复制到剪贴板');
    } else {
      message.error('复制失败，请手动复制');
    }
  };

  /** 生成后滚动到结果区 */
  const handleGenerateAndScroll = async () => {
    await handleGenerate();
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
  };

  return (
    <Content style={{ padding: '28px 36px', maxWidth: 1300, margin: '0 auto' }}>
      {/* ─── 页面标题 ─── */}
      <div style={{ marginBottom: 28 }}>
        <Space align="center" size={12} style={{ marginBottom: 4 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(99,102,241,0.3)',
          }}>
            <ExperimentOutlined style={{ fontSize: 20, color: '#fff' }} />
          </div>
          <div>
            <Title level={3} style={{ margin: 0, color: '#0f172a', fontWeight: 700 }}>
              Prompt 实验工作台
            </Title>
            <Text style={{ fontSize: 13, color: '#64748b' }}>
              结构化构建高质量 Prompt，自动适配 GPT / Claude / DeepSeek / Gemini / 豆包 / 通义千问 等优化策略
            </Text>
          </div>
        </Space>
      </div>

      {/* ─── 统计卡片 ─── */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {[
          { icon: <RocketOutlined />, color: '#6366f1', bg: '#eef2ff', label: '模型策略', value: '4+', desc: '自动适配优化' },
          { icon: <DatabaseOutlined />, color: '#10b981', bg: '#ecfdf5', label: '模板知识库', value: '30+', desc: '预置Prompt模板' },
          { icon: <ClockCircleOutlined />, color: '#f59e0b', bg: '#fffbeb', label: '历史记录', value: '自动保存', desc: '每次生成留痕' },
          { icon: <ThunderboltOutlined />, color: '#8b5cf6', bg: '#f5f3ff', label: '智能补全', value: '3维', desc: '角色+任务+模型' },
        ].map((item, i) => (
          <Col xs={24} sm={12} md={6} key={i}>
            <Card className="stat-card-gradient" size="small" bodyStyle={{ padding: '18px 20px' }}>
              <Space align="start" size={12}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: item.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <span style={{ fontSize: 18, color: item.color }}>{item.icon}</span>
                </div>
                <div>
                  <Statistic
                    value={item.value}
                    valueStyle={{ fontSize: 20, fontWeight: 700, color: '#0f172a' }}
                  />
                  <Text style={{ fontSize: 11, color: '#64748b' }}>{item.label} · {item.desc}</Text>
                </div>
              </Space>
            </Card>
          </Col>
        ))}
      </Row>

      {/* ─── Prompt 构造卡片 ─── */}
      <PromptForm
        formData={formData}
        onUpdateField={updateField}
        onGenerate={handleGenerateAndScroll}
        onAutoComplete={handleAutoComplete}
        onAutoCompleteContext={handleAutoCompleteContext}
        onAutoCompleteConstraints={handleAutoCompleteConstraints}
        onReset={handleReset}
        loading={loading}
        onCopy={handleCopy}
        generatedPrompt={generatedPrompt}
      />

      {/* ─── 结果展示区 ─── */}
      {generatedPrompt && (
        <div ref={resultRef}>
          <Card
            style={{
              marginTop: 24,
              borderRadius: 12,
              border: '1px solid #d9f99d',
              boxShadow: '0 2px 16px rgba(16,185,129,0.06)',
            }}
            title={
              <Space size={10}>
                <div style={{
                  width: 28, height: 28, borderRadius: 7,
                  background: '#ecfdf5', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <CheckCircleOutlined style={{ color: '#10b981', fontSize: 15 }} />
                </div>
                <Text strong style={{ fontSize: 15, color: '#0f172a' }}>实验结果</Text>
                {method === 'llm' && (
                  <Tag color="blue" style={{ borderRadius: 6, fontSize: 11 }}>
                    AI 智能生成
                  </Tag>
                )}
                {method === 'template_fallback' && (
                  <Tag color="orange" style={{ borderRadius: 6, fontSize: 11 }}>
                    模板拼接（API 不可用）
                  </Tag>
                )}
                {modelStrategy && (
                  <Tag color="purple" style={{ borderRadius: 6, fontSize: 11 }}>
                    {modelStrategy}
                  </Tag>
                )}
              </Space>
            }
            extra={
              <Button
                icon={<CopyOutlined />}
                size="small"
                onClick={handleCopy}
                style={{ borderRadius: 6 }}
              >
                复制 Prompt
              </Button>
            }
          >
            {/* ─── 优化说明 ─── */}
            {optimizationNotes && (
              <div style={{
                marginBottom: 16, padding: '10px 16px',
                background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
                border: '1px solid #bbf7d0', borderRadius: 8,
              }}>
                <Text style={{ fontSize: 12, color: '#166534', whiteSpace: 'pre-line' }}>
                  {optimizationNotes}
                </Text>
              </div>
            )}

            {/* ─── Prompt 输出 ─── */}
            <div style={{
              background: '#0f172a',
              borderRadius: 10,
              overflow: 'hidden',
              boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.3)',
            }}>
              {/* 代码窗口标题栏 */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '10px 16px',
                background: '#1e293b',
                borderBottom: '1px solid #334155',
              }}>
                <span style={{ width: 10, height: 10, borderRadius: 5, background: '#ef4444' }} />
                <span style={{ width: 10, height: 10, borderRadius: 5, background: '#f59e0b' }} />
                <span style={{ width: 10, height: 10, borderRadius: 5, background: '#10b981' }} />
                <Text style={{ color: '#64748b', fontSize: 11, marginLeft: 8, fontFamily: 'monospace' }}>
                  generated_prompt.txt
                </Text>
              </div>
              {/* 代码内容 */}
              <pre style={{
                color: '#e2e8f0',
                padding: '20px 24px',
                fontSize: 13.5,
                lineHeight: 1.85,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                maxHeight: 550,
                overflow: 'auto',
                margin: 0,
                tabSize: 2,
              }}>
                {generatedPrompt}
              </pre>
            </div>
          </Card>
        </div>
      )}
    </Content>
  );
}

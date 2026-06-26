/** 实验记录页面 — 科研平台风格 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  Layout, Typography, Space, Button, Input, Card, message, Row, Col,
  Drawer, Descriptions, Tag, Divider, Timeline, Empty, Tooltip,
} from 'antd';
import {
  HistoryOutlined, SearchOutlined, ReloadOutlined, CopyOutlined,
  DeleteOutlined, ExperimentOutlined, EyeOutlined, ClockCircleOutlined,
} from '@ant-design/icons';
import ConfirmDeleteModal from '../components/ConfirmModal';
import { copyToClipboard } from '../utils/copyToClipboard';
import * as historyApi from '../api/history';

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;

const MODEL_COLORS = { ChatGPT: '#10a37f', Claude: '#d97706', DeepSeek: '#6366f1', Gemini: '#4285f1' };

export default function HistoryPage() {
  const [histories, setHistories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [detailOpen, setDetailOpen] = useState(false);
  const [viewing, setViewing] = useState(null);

  const fetchHistories = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      const data = await historyApi.getHistories(params);
      setHistories(data || []);
    } catch (err) {
      message.error(`加载失败: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { fetchHistories(); }, [fetchHistories]);

  const openDeleteModal = (record) => {
    setDeletingId(record.id);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await historyApi.deleteHistory(deletingId);
      message.success('记录已删除');
      setDeleteModalOpen(false);
      setDeletingId(null);
      fetchHistories();
    } catch (err) {
      message.error(`删除失败: ${err.message}`);
    } finally {
      setDeleteLoading(false);
    }
  };

  const openDetail = (record) => {
    setViewing(record);
    setDetailOpen(true);
  };

  const handleCopy = async (text) => {
    const ok = await copyToClipboard(text);
    message[ok ? 'success' : 'error'](ok ? '已复制到剪贴板' : '复制失败');
  };

  /** 解析用户输入 JSON */
  const parseUserInput = (inputStr) => {
    try { return JSON.parse(inputStr); } catch { return null; }
  };

  /** 获取模型颜色 */
  const getModelColor = (model) => {
    for (const [k, v] of Object.entries(MODEL_COLORS)) {
      if (model?.includes(k)) return v;
    }
    return '#64748b';
  };

  return (
    <Content style={{ padding: '28px 36px', maxWidth: 1200, margin: '0 auto' }}>
      {/* ─── 页面标题 ─── */}
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Space align="center" size={12}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(245,158,11,0.3)',
          }}>
            <HistoryOutlined style={{ fontSize: 20, color: '#fff' }} />
          </div>
          <div>
            <Title level={3} style={{ margin: 0, color: '#0f172a', fontWeight: 700 }}>
              实验记录
            </Title>
            <Text style={{ fontSize: 13, color: '#64748b' }}>
              每次 Prompt 生成自动留痕 · 共 {histories.length} 条记录
            </Text>
          </div>
        </Space>
      </div>

      {/* ─── 搜索栏 ─── */}
      <Card style={{ borderRadius: 10, marginBottom: 20, border: '1px solid #e8ecf1' }} bodyStyle={{ padding: '14px 20px' }}>
        <Row gutter={12} align="middle">
          <Col flex="auto">
            <Input prefix={<SearchOutlined />} value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索 Prompt 内容或模型名称..." allowClear size="large" style={{ borderRadius: 8 }}
              onPressEnter={fetchHistories} />
          </Col>
          <Col>
            <Button icon={<ReloadOutlined />} onClick={fetchHistories} size="large" style={{ borderRadius: 8 }}>刷新</Button>
          </Col>
        </Row>
      </Card>

      {/* ─── 时间线列表 ─── */}
      {loading ? (
        <Card loading style={{ borderRadius: 10, height: 300 }} />
      ) : histories.length === 0 ? (
        <Card style={{ borderRadius: 10, textAlign: 'center', padding: 48, border: '1px dashed #d4d4d8' }}>
          <Empty description="暂无实验记录，请先生成 Prompt" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </Card>
      ) : (
        <Timeline
          items={histories.map((h) => ({
            dot: (
              <div style={{
                width: 12, height: 12, borderRadius: 4,
                background: getModelColor(h.model_used),
              }} />
            ),
            children: (
              <Card
                key={h.id}
                hoverable
                size="small"
                style={{ borderRadius: 10, border: '1px solid #e8ecf1', marginBottom: 4 }}
                bodyStyle={{ padding: '14px 18px' }}
                onClick={() => openDetail(h)}
              >
                <Row justify="space-between" align="middle" wrap>
                  <Col flex="auto">
                    <Space size={8}>
                      <Tag color={getModelColor(h.model_used)} style={{ borderRadius: 5, fontSize: 11 }}>
                        {h.model_used || '通用'}
                      </Tag>
                      <Text style={{ fontSize: 13, color: '#334155', fontWeight: 500 }}>
                        #{h.id} 实验
                      </Text>
                    </Space>
                    <Paragraph
                      ellipsis={{ rows: 2 }}
                      style={{
                        margin: '8px 0 0', fontSize: 12, color: '#64748b',
                        fontFamily: 'monospace', lineHeight: 1.6,
                      }}
                    >
                      {h.generated_prompt}
                    </Paragraph>
                  </Col>
                  <Col>
                    <Space size={4} onClick={(e) => e.stopPropagation()}>
                      <Tooltip title="查看详情"><Button type="text" size="small" icon={<EyeOutlined />} onClick={() => openDetail(h)} /></Tooltip>
                      <Tooltip title="复制"><Button type="text" size="small" icon={<CopyOutlined />} onClick={() => handleCopy(h.generated_prompt)} /></Tooltip>
                      <Tooltip title="删除"><Button type="text" danger size="small" icon={<DeleteOutlined />} onClick={() => openDeleteModal(h)} /></Tooltip>
                    </Space>
                    <Text style={{ fontSize: 10, color: '#94a3b8', display: 'block', textAlign: 'right', marginTop: 4 }}>
                      <ClockCircleOutlined style={{ marginRight: 4 }} />
                      {h.created_at ? new Date(h.created_at).toLocaleString('zh-CN') : '—'}
                    </Text>
                  </Col>
                </Row>
              </Card>
            ),
          }))}
        />
      )}

      {/* ─── 删除确认 ─── */}
      <ConfirmDeleteModal
        open={deleteModalOpen}
        title="删除实验记录"
        content={`确定要删除实验记录 #${deletingId} 吗？`}
        onConfirm={handleDelete}
        onCancel={() => { setDeleteModalOpen(false); setDeletingId(null); }}
        loading={deleteLoading}
      />

      {/* ─── 详情抽屉 ─── */}
      <Drawer title="实验记录详情" open={detailOpen} onClose={() => setDetailOpen(false)} width={680}>
        {viewing && (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="实验编号">#{viewing.id}</Descriptions.Item>
              <Descriptions.Item label="目标模型">
                <Tag color={getModelColor(viewing.model_used)}>{viewing.model_used || '通用'}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="实验时间">
                {viewing.created_at ? new Date(viewing.created_at).toLocaleString('zh-CN') : '—'}
              </Descriptions.Item>
            </Descriptions>

            {/* 用户输入参数 */}
            {(() => {
              const input = parseUserInput(viewing.user_input);
              if (!input) return null;
              return (
                <>
                  <Divider style={{ margin: '12px 0' }}>输入参数</Divider>
                  <Descriptions column={1} bordered size="small">
                    <Descriptions.Item label="角色">{input.role || '—'}</Descriptions.Item>
                    <Descriptions.Item label="任务">{input.task || '—'}</Descriptions.Item>
                    {input.context && <Descriptions.Item label="背景">{input.context}</Descriptions.Item>}
                    {input.constraints && <Descriptions.Item label="约束">{input.constraints}</Descriptions.Item>}
                    <Descriptions.Item label="输出格式">{input.output_format || '—'}</Descriptions.Item>
                    {input.example && <Descriptions.Item label="示例">{input.example}</Descriptions.Item>}
                  </Descriptions>
                </>
              );
            })()}

            <Divider style={{ margin: '12px 0' }}>生成结果</Divider>
            <div style={{ background: '#0f172a', borderRadius: 10, overflow: 'hidden' }}>
              <div style={{ padding: '8px 14px', background: '#1e293b', borderBottom: '1px solid #334155', display: 'flex', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: 4, background: '#ef4444' }} />
                <span style={{ width: 8, height: 8, borderRadius: 4, background: '#f59e0b' }} />
                <span style={{ width: 8, height: 8, borderRadius: 4, background: '#10b981' }} />
              </div>
              <pre style={{
                color: '#e2e8f0', padding: 18, fontSize: 13, lineHeight: 1.7,
                whiteSpace: 'pre-wrap', maxHeight: 450, overflow: 'auto', margin: 0,
              }}>{viewing.generated_prompt}</pre>
            </div>

            <Button block type="primary" icon={<CopyOutlined />} onClick={() => handleCopy(viewing.generated_prompt)}
              size="large" style={{ borderRadius: 10, background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', border: 'none' }}>
              复制 Prompt
            </Button>
          </Space>
        )}
      </Drawer>
    </Content>
  );
}

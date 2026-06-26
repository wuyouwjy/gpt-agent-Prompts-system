/** 模板知识库页面 — 科研平台风格 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  Layout, Typography, Space, Button, Select, Input, Modal, Form, Tag,
  Card, message, Row, Col, Divider, Drawer, Descriptions, Tooltip, Badge,
} from 'antd';
import {
  PlusOutlined, SearchOutlined, ReloadOutlined, BookOutlined,
  FilterOutlined, TagsOutlined, CopyOutlined, EyeOutlined,
  EditOutlined, DeleteOutlined, ExperimentOutlined,
} from '@ant-design/icons';
import ConfirmDeleteModal from '../components/ConfirmModal';
import { copyToClipboard } from '../utils/copyToClipboard';
import * as templateApi from '../api/template';

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const CATEGORY_OPTIONS = ['全部', 'ChatGPT', 'Claude', 'DeepSeek', 'Gemini', '自定义', '通用'];
const CATEGORY_COLORS = {
  ChatGPT: '#10a37f', Claude: '#d97706', DeepSeek: '#6366f1', Gemini: '#4285f4',
  自定义: '#ec4899', 通用: '#64748b',
};

export default function TemplateLibrary() {
  // ─── 状态 ───
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ category: '全部', tag: '', search: '' });

  // 弹窗/抽屉
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);
  const [viewingTemplate, setViewingTemplate] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [editForm] = Form.useForm();

  // ─── 加载模板 ───
  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.category && filters.category !== '全部') params.category = filters.category;
      if (filters.tag) params.tag = filters.tag;
      if (filters.search) params.search = filters.search;
      const data = await templateApi.getTemplates(params);
      setTemplates(data || []);
    } catch (err) {
      message.error(`加载失败: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchTemplates(); }, [fetchTemplates]);

  // ─── 新增/编辑 ───
  const openEditModal = (record) => {
    setEditingTemplate(record || null);
    if (record) editForm.setFieldsValue(record);
    else editForm.resetFields();
    setEditModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await editForm.validateFields();
      setSubmitLoading(true);
      if (editingTemplate) {
        await templateApi.updateTemplate(editingTemplate.id, values);
        message.success('模板已更新');
      } else {
        await templateApi.createTemplate(values);
        message.success('模板已创建');
      }
      setEditModalOpen(false);
      editForm.resetFields();
      fetchTemplates();
    } catch (err) {
      if (err.errorFields) return;
      message.error(`操作失败: ${err.message}`);
    } finally {
      setSubmitLoading(false);
    }
  };

  // ─── 删除 ───
  const openDeleteModal = (record) => {
    setDeletingId(record.id);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await templateApi.deleteTemplate(deletingId);
      message.success('模板已删除');
      setDeleteModalOpen(false);
      setDeletingId(null);
      fetchTemplates();
    } catch (err) {
      message.error(`删除失败: ${err.message}`);
    } finally {
      setDeleteLoading(false);
    }
  };

  // ─── 复制模板 ───
  const handleCopy = async (record) => {
    try {
      await templateApi.copyTemplate(record.id);
      message.success('模板已复制');
      fetchTemplates();
    } catch (err) {
      message.error(`复制失败: ${err.message}`);
    }
  };

  const handleCopyText = async (text) => {
    const ok = await copyToClipboard(text);
    message[ok ? 'success' : 'error'](ok ? '已复制到剪贴板' : '复制失败');
  };

  // ─── 查看详情 ───
  const openDetail = (record) => {
    setViewingTemplate(record);
    setDetailDrawerOpen(true);
  };

  // ─── 渲染模板卡片 ───
  const renderTemplateCard = (record) => (
    <Card
      key={record.id}
      hoverable
      size="small"
      style={{
        borderRadius: 10,
        border: '1px solid #e8ecf1',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
      bodyStyle={{ padding: '16px 18px', flex: 1, display: 'flex', flexDirection: 'column' }}
      onClick={() => openDetail(record)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* 分类 Tag */}
      <div style={{ marginBottom: 8 }}>
        <Tag color={CATEGORY_COLORS[record.category] || '#64748b'} style={{ borderRadius: 5, fontSize: 11 }}>
          {record.category}
        </Tag>
        {record.model_target && (
          <Tag style={{ borderRadius: 5, fontSize: 11, background: '#f1f5f9', color: '#475569', border: 'none' }}>
            {record.model_target}
          </Tag>
        )}
      </div>

      {/* 标题 */}
      <Text strong style={{ fontSize: 14, color: '#0f172a', marginBottom: 6, display: 'block' }}>
        {record.title}
      </Text>

      {/* Prompt 预览 */}
      <Paragraph
        ellipsis={{ rows: 3, expandable: false }}
        style={{
          fontSize: 11, color: '#64748b', fontFamily: 'monospace',
          lineHeight: 1.7, flex: 1, marginBottom: 12,
          whiteSpace: 'pre-wrap',
        }}
      >
        {record.prompt_text}
      </Paragraph>

      {/* 标签 */}
      <div style={{ marginBottom: 10, minHeight: 20 }}>
        {record.tags?.split(',').filter(Boolean).slice(0, 3).map((t) => (
          <Tag key={t} style={{ fontSize: 10, borderRadius: 4, marginBottom: 2, background: '#eef2ff', color: '#4338ca', border: 'none' }}>
            {t.trim()}
          </Tag>
        ))}
      </div>

      {/* 操作按钮 */}
      <div style={{ display: 'flex', gap: 6, borderTop: '1px solid #f1f5f9', paddingTop: 10 }}
        onClick={(e) => e.stopPropagation()}
      >
        <Tooltip title="查看详情"><Button type="text" size="small" icon={<EyeOutlined />} onClick={() => openDetail(record)} /></Tooltip>
        <Tooltip title="编辑"><Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEditModal(record)} /></Tooltip>
        <Tooltip title="复制模板"><Button type="text" size="small" icon={<CopyOutlined />} onClick={() => handleCopy(record)} /></Tooltip>
        <div style={{ flex: 1 }} />
        <Tooltip title="删除"><Button type="text" danger size="small" icon={<DeleteOutlined />} onClick={() => openDeleteModal(record)} /></Tooltip>
      </div>
    </Card>
  );

  return (
    <Content style={{ padding: '28px 36px', maxWidth: 1400, margin: '0 auto' }}>
      {/* ─── 页面标题 ─── */}
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Space align="center" size={12}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(16,185,129,0.3)',
          }}>
            <BookOutlined style={{ fontSize: 20, color: '#fff' }} />
          </div>
          <div>
            <Title level={3} style={{ margin: 0, color: '#0f172a', fontWeight: 700 }}>
              模板知识库
            </Title>
            <Text style={{ fontSize: 13, color: '#64748b' }}>
              收录 {templates.length} 条 Prompt 模板，支持分类筛选与一键复用
            </Text>
          </div>
        </Space>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => openEditModal(null)}
          size="large"
          style={{
            borderRadius: 10, height: 42,
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            border: 'none', boxShadow: '0 3px 10px rgba(16,185,129,0.3)',
          }}
        >
          新增模板
        </Button>
      </div>

      {/* ─── 筛选栏 ─── */}
      <Card style={{ borderRadius: 10, marginBottom: 20, border: '1px solid #e8ecf1' }} bodyStyle={{ padding: '14px 20px' }}>
        <Row gutter={[12, 8]} align="middle">
          <Col><FilterOutlined style={{ color: '#64748b' }} /></Col>
          <Col xs={24} sm={4} md={3}>
            <Select value={filters.category} onChange={(v) => setFilters((f) => ({ ...f, category: v }))}
              options={CATEGORY_OPTIONS.map((c) => ({ label: c, value: c }))}
              style={{ width: '100%', borderRadius: 6 }} placeholder="分类" />
          </Col>
          <Col xs={24} sm={4} md={3}>
            <Input prefix={<TagsOutlined />} value={filters.tag} onChange={(e) => setFilters((f) => ({ ...f, tag: e.target.value }))}
              placeholder="标签" allowClear style={{ borderRadius: 6 }} />
          </Col>
          <Col xs={24} sm={6} md={4}>
            <Input prefix={<SearchOutlined />} value={filters.search} onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              placeholder="搜索标题/内容..." allowClear style={{ borderRadius: 6 }} />
          </Col>
          <Col><Button icon={<ReloadOutlined />} onClick={fetchTemplates} style={{ borderRadius: 6 }}>刷新</Button></Col>
        </Row>
      </Card>

      {/* ─── 模板卡片网格 ─── */}
      {loading ? (
        <Row gutter={[16, 16]}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Col xs={24} sm={12} md={8} lg={6} key={i}>
              <Card loading style={{ borderRadius: 10, height: 240 }} />
            </Col>
          ))}
        </Row>
      ) : (
        <Row gutter={[16, 16]}>
          {templates.map((t) => (
            <Col xs={24} sm={12} md={8} lg={6} key={t.id}>
              {renderTemplateCard(t)}
            </Col>
          ))}
          {templates.length === 0 && (
            <Col span={24}>
              <Card style={{ borderRadius: 10, textAlign: 'center', padding: 48, border: '1px dashed #d4d4d8' }}>
                <BookOutlined style={{ fontSize: 40, color: '#cbd5e1', marginBottom: 12 }} />
                <div><Text type="secondary">暂无模板，点击「新增模板」创建第一条</Text></div>
              </Card>
            </Col>
          )}
        </Row>
      )}

      {/* ─── 新增/编辑弹窗 ─── */}
      <Modal
        title={editingTemplate ? '编辑模板' : '新增模板'}
        open={editModalOpen}
        onOk={handleSubmit}
        onCancel={() => setEditModalOpen(false)}
        okText={editingTemplate ? '保存' : '创建'}
        confirmLoading={submitLoading}
        width={720}
        destroyOnClose
      >
        <Form form={editForm} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={14}>
              <Form.Item name="title" label="模板标题" rules={[{ required: true, message: '请输入标题' }]}>
                <Input placeholder="如: Python代码审查助手" />
              </Form.Item>
            </Col>
            <Col span={10}>
              <Form.Item name="category" label="分类" rules={[{ required: true }]} initialValue="通用">
                <Select options={CATEGORY_OPTIONS.filter((c) => c !== '全部').map((c) => ({ label: c, value: c }))} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="tags" label="标签（逗号分隔）">
                <Input placeholder="如: Python, 代码审查, 开发工具" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="model_target" label="目标模型">
                <Input placeholder="如: ChatGPT (GPT-4o)" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="prompt_text" label="Prompt 全文" rules={[{ required: true, message: '请输入 Prompt 内容' }]}>
            <TextArea rows={8} placeholder="在此输入完整的 Prompt 模板内容..." style={{ fontFamily: 'monospace' }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* ─── 删除确认弹窗 ─── */}
      <ConfirmDeleteModal
        open={deleteModalOpen}
        title="删除模板"
        content={`确定要删除模板 #${deletingId} 吗？此操作不可恢复。`}
        onConfirm={handleDelete}
        onCancel={() => { setDeleteModalOpen(false); setDeletingId(null); }}
        loading={deleteLoading}
      />

      {/* ─── 详情抽屉 ─── */}
      <Drawer title="模板详情" open={detailDrawerOpen} onClose={() => setDetailDrawerOpen(false)} width={600}>
        {viewingTemplate && (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="标题"><Text strong>{viewingTemplate.title}</Text></Descriptions.Item>
              <Descriptions.Item label="分类"><Tag color={CATEGORY_COLORS[viewingTemplate.category]}>{viewingTemplate.category}</Tag></Descriptions.Item>
              <Descriptions.Item label="目标模型">{viewingTemplate.model_target || '—'}</Descriptions.Item>
              <Descriptions.Item label="标签">
                {viewingTemplate.tags?.split(',').filter(Boolean).map((t) => <Tag key={t}>{t.trim()}</Tag>) || '—'}
              </Descriptions.Item>
              <Descriptions.Item label="更新时间">{viewingTemplate.updated_at ? new Date(viewingTemplate.updated_at).toLocaleString('zh-CN') : '—'}</Descriptions.Item>
            </Descriptions>
            <Divider style={{ margin: '12px 0' }}>Prompt 内容</Divider>
            <pre style={{
              background: '#0f172a', color: '#e2e8f0', padding: 18, borderRadius: 10,
              fontSize: 13, lineHeight: 1.7, whiteSpace: 'pre-wrap', maxHeight: 400, overflow: 'auto',
            }}>{viewingTemplate.prompt_text}</pre>
            <Button block icon={<CopyOutlined />} onClick={() => handleCopyText(viewingTemplate.prompt_text)} style={{ borderRadius: 8 }}>
              复制 Prompt 内容
            </Button>
          </Space>
        )}
      </Drawer>
    </Content>
  );
}

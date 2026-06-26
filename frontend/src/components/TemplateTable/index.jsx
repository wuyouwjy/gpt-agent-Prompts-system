/** 模板表格组件 — 展示、筛选、操作 */
import React from 'react';
import { Table, Tag, Space, Button, Tooltip, Typography } from 'antd';
import {
  EditOutlined, DeleteOutlined, CopyOutlined, EyeOutlined,
} from '@ant-design/icons';

const { Text } = Typography;

// 分类颜色映射
const CATEGORY_COLORS = {
  ChatGPT: '#10a37f',
  Claude: '#d97706',
  DeepSeek: '#6366f1',
  Gemini: '#4285f4',
  自定义: '#ec4899',
  通用: '#6b7280',
};

export default function TemplateTable({
  dataSource,
  loading,
  onEdit,
  onDelete,
  onCopy,
  onView,
  pagination,
  onChange,
}) {
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 60,
      align: 'center',
    },
    {
      title: '标题',
      dataIndex: 'title',
      width: 200,
      ellipsis: true,
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: '分类',
      dataIndex: 'category',
      width: 110,
      render: (cat) => (
        <Tag color={CATEGORY_COLORS[cat] || '#6b7280'} style={{ borderRadius: 8 }}>
          {cat}
        </Tag>
      ),
    },
    {
      title: '标签',
      dataIndex: 'tags',
      width: 200,
      render: (tags) => {
        if (!tags) return <Text type="secondary">—</Text>;
        return tags.split(',').filter(Boolean).map((tag) => (
          <Tag key={tag} color="blue" style={{ borderRadius: 8, marginBottom: 2 }}>
            {tag.trim()}
          </Tag>
        ));
      },
    },
    {
      title: '目标模型',
      dataIndex: 'model_target',
      width: 130,
      render: (text) => text || <Text type="secondary">—</Text>,
    },
    {
      title: 'Prompt 预览',
      dataIndex: 'prompt_text',
      ellipsis: true,
      width: 300,
      render: (text) => (
        <Text
          ellipsis={{ tooltip: text }}
          style={{ maxWidth: 280, fontFamily: 'monospace', fontSize: 12 }}
        >
          {text}
        </Text>
      ),
    },
    {
      title: '更新时间',
      dataIndex: 'updated_at',
      width: 170,
      render: (text) => text ? new Date(text).toLocaleString('zh-CN') : '—',
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="查看详情">
            <Button
              type="link"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => onView?.(record)}
            />
          </Tooltip>
          <Tooltip title="编辑">
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => onEdit?.(record)}
            />
          </Tooltip>
          <Tooltip title="复制">
            <Button
              type="link"
              size="small"
              icon={<CopyOutlined />}
              onClick={() => onCopy?.(record)}
            />
          </Tooltip>
          <Tooltip title="删除">
            <Button
              type="link"
              danger
              size="small"
              icon={<DeleteOutlined />}
              onClick={() => onDelete?.(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={dataSource}
      rowKey="id"
      loading={loading}
      pagination={{
        ...pagination,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total) => `共 ${total} 条模板`,
      }}
      onChange={onChange}
      scroll={{ x: 1200 }}
      size="middle"
    />
  );
}

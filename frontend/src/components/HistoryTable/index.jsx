/** 历史记录表格组件 */
import React from 'react';
import { Table, Tag, Space, Button, Tooltip, Typography } from 'antd';
import { DeleteOutlined, EyeOutlined, CopyOutlined } from '@ant-design/icons';

const { Text } = Typography;

// 模型颜色
const MODEL_COLORS = {
  ChatGPT: '#10a37f',
  Claude: '#d97706',
  DeepSeek: '#6366f1',
  Gemini: '#4285f1',
};

export default function HistoryTable({
  dataSource,
  loading,
  onDelete,
  onView,
  onCopy,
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
      title: '目标模型',
      dataIndex: 'model_used',
      width: 110,
      render: (text) => {
        const color = Object.keys(MODEL_COLORS).find((k) => text?.includes(k));
        return (
          <Tag color={MODEL_COLORS[color] || '#6b7280'} style={{ borderRadius: 8 }}>
            {text || '通用'}
          </Tag>
        );
      },
    },
    {
      title: '生成的 Prompt',
      dataIndex: 'generated_prompt',
      ellipsis: true,
      width: 400,
      render: (text) => (
        <Text
          ellipsis={{ tooltip: { title: <pre style={{ maxHeight: 400, overflow: 'auto', whiteSpace: 'pre-wrap' }}>{text}</pre>, overlayStyle: { maxWidth: 600 } } }}
          style={{ fontFamily: 'monospace', fontSize: 12, maxWidth: 380 }}
        >
          {text}
        </Text>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      width: 170,
      render: (text) => text ? new Date(text).toLocaleString('zh-CN') : '—',
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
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
          <Tooltip title="复制Prompt">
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
        showTotal: (total) => `共 ${total} 条记录`,
      }}
      onChange={onChange}
      scroll={{ x: 1000 }}
      size="middle"
    />
  );
}

/** 删除确认弹窗 — 需要输入 "DELETE" 才能确认（防误删） */
import React, { useState } from 'react';
import { Modal, Input, Typography, Space, Alert } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';

const { Text } = Typography;

export default function ConfirmDeleteModal({ open, title, content, onConfirm, onCancel, loading }) {
  const [inputValue, setInputValue] = useState('');

  const handleOk = () => {
    if (inputValue.trim() === 'DELETE') {
      onConfirm();
      setInputValue('');
    }
  };

  const handleCancel = () => {
    setInputValue('');
    onCancel();
  };

  return (
    <Modal
      title={
        <Space>
          <ExclamationCircleOutlined style={{ color: '#ff4d4f', fontSize: 20 }} />
          <span>{title || '确认删除'}</span>
        </Space>
      }
      open={open}
      onOk={handleOk}
      onCancel={handleCancel}
      okText="确认删除"
      cancelText="取消"
      okButtonProps={{
        danger: true,
        disabled: inputValue.trim() !== 'DELETE',
        loading,
      }}
      destroyOnClose
    >
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <Alert
          type="error"
          message="此操作不可恢复！"
          description={content || '确认后数据将被永久删除。'}
          showIcon
        />
        <div>
          <Text strong>请输入 </Text>
          <Text code style={{ fontSize: 16, letterSpacing: 2 }}>DELETE</Text>
          <Text strong> 以确认删除：</Text>
        </div>
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="请输入 DELETE"
          size="large"
          style={{ letterSpacing: 2, fontFamily: 'monospace' }}
          onPressEnter={handleOk}
        />
      </Space>
    </Modal>
  );
}

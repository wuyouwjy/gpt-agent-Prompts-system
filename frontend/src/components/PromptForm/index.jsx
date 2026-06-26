/** Prompt 生成表单组件 — 科研平台风格 */
import React, { useState } from 'react';
import {
  Card, Form, Input, Select, Button, Space, Tooltip, Row, Col, Divider, Typography, Alert,
} from 'antd';
import {
  ExperimentOutlined, RobotOutlined, BulbOutlined, SendOutlined,
  ReloadOutlined, CopyOutlined, AimOutlined, EditOutlined,
  ThunderboltOutlined, InfoCircleOutlined,
} from '@ant-design/icons';

const { TextArea } = Input;
const { Text, Title } = Typography;

// ─── 模型选项 ───
const MODEL_OPTIONS = [
  { label: 'ChatGPT (GPT-4o / GPT-4.1)', value: 'ChatGPT' },
  { label: 'Claude 3.5 / Claude 4', value: 'Claude' },
  { label: 'DeepSeek Chat / Reasoner', value: 'DeepSeek' },
  { label: 'Gemini', value: 'Gemini' },
  { label: '自定义模型', value: '自定义' },
];

// ─── 预设角色选项 ───
const ROLE_OPTIONS = [
  'Python工程师',
  '前端工程师',
  '全栈工程师',
  '系统架构师',
  '数据分析师',
  '数据工程师',
  '产品经理',
  '技术经理',
  'DevOps工程师',
  '安全工程师',
  '测试工程师',
  '算法工程师',
  'AI研究员',
  'NLP工程师',
  '技术写作',
  'UX设计师',
];

// ─── 输出格式选项 ───
const FORMAT_OPTIONS = ['Markdown', 'JSON', '表格', '代码', '纯文本', '自定义'];

export default function PromptForm({
  formData,
  onUpdateField,
  onGenerate,
  onAutoComplete,
  onReset,
  loading,
  onCopy,
  generatedPrompt,
}) {
  // 自定义角色输入
  const [customRole, setCustomRole] = useState('');
  const isCustomRole = formData.role && !ROLE_OPTIONS.includes(formData.role);

  /** 处理角色选择 */
  const handleRoleChange = (value) => {
    if (value === '__custom__') {
      // 用户点了"自定义角色"选项，清空 role 让其输入
      onUpdateField('role', '');
      setCustomRole('');
    } else {
      onUpdateField('role', value);
      setCustomRole('');
    }
  };

  /** 自定义角色确认 */
  const handleCustomRoleBlur = () => {
    if (customRole.trim()) {
      onUpdateField('role', customRole.trim());
    }
  };

  return (
    <Card
      style={{
        borderRadius: 12,
        border: '1px solid #e8ecf1',
        boxShadow: '0 2px 16px rgba(0,0,0,0.03)',
      }}
      title={
        <Space size={10}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <ExperimentOutlined style={{ color: '#fff', fontSize: 16 }} />
          </div>
          <div>
            <Text strong style={{ fontSize: 16, color: '#1e293b' }}>Prompt 构造器</Text>
            <Text style={{ fontSize: 11, color: '#94a3b8', display: 'block', lineHeight: 1.2 }}>
              结构化参数输入 · 自动拼接标准 Prompt · 模型策略自适应
            </Text>
          </div>
        </Space>
      }
      extra={
        <Space>
          <Tooltip title="根据已填角色/任务智能补全上下文和约束">
            <Button icon={<BulbOutlined />} onClick={onAutoComplete} size="small" style={{ borderRadius: 6 }}>
              智能补全
            </Button>
          </Tooltip>
          <Button icon={<ReloadOutlined />} onClick={onReset} size="small" style={{ borderRadius: 6 }}>
            清空
          </Button>
        </Space>
      }
    >
      {/* ─── 快速提示 ─── */}
      <Alert
        message={
          <Text style={{ fontSize: 12 }}>
            <InfoCircleOutlined style={{ marginRight: 6, color: '#6366f1' }} />
            填写 <Text code style={{ fontSize: 11 }}>角色</Text> 和 <Text code style={{ fontSize: 11 }}>任务</Text> 后点击「智能补全」可自动推荐上下文与约束；选择不同「执行目标」将触发对应模型的 Prompt 优化策略。
          </Text>
        }
        type="info"
        showIcon={false}
        style={{
          marginBottom: 20, borderRadius: 8,
          background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
          border: '1px solid #ddd6fe',
        }}
      />

      <Form layout="vertical" size="large">
        {/* 第1行：执行目标 + 角色 */}
        <Row gutter={20}>
          <Col xs={24} md={8}>
            <Form.Item
              label={<Space size={4}><AimOutlined style={{ color: '#6366f1' }} /><Text strong style={{ fontSize: 13 }}>执行目标</Text></Space>}
              tooltip="选择目标模型以应用对应的Prompt优化策略"
              required
            >
              <Select
                value={formData.model_target}
                onChange={(v) => onUpdateField('model_target', v)}
                options={MODEL_OPTIONS}
                placeholder="选择目标大模型"
                style={{ borderRadius: 8 }}
              />
            </Form.Item>
            <div style={{ marginTop: -12, marginBottom: 16 }}>
              <Text type="secondary" style={{ fontSize: 11 }}>
                决定 Prompt 优化策略（结构优化 / 逻辑强化 / 思维链 / 简洁化）
              </Text>
            </div>
          </Col>
          <Col xs={24} md={16}>
            <Form.Item
              label={<Space size={4}><RobotOutlined style={{ color: '#6366f1' }} /><Text strong style={{ fontSize: 13 }}>AI 扮演角色</Text></Space>}
              tooltip="定义AI需要扮演的角色身份"
              required
            >
              <Row gutter={8}>
                <Col flex="auto">
                  <Select
                    value={isCustomRole ? '__custom__' : (formData.role || undefined)}
                    onChange={handleRoleChange}
                    options={[
                      ...ROLE_OPTIONS.map((r) => ({ label: r, value: r })),
                      { label: '✏️ 自定义角色...', value: '__custom__' },
                    ]}
                    placeholder="选择预设角色..."
                    showSearch
                    style={{ borderRadius: 8 }}
                    filterOption={(input, option) =>
                      option.label.toLowerCase().includes(input.toLowerCase())
                    }
                  />
                </Col>
                {(isCustomRole || (!formData.role && customRole !== '')) && (
                  <Col flex="200px">
                    <Input
                      placeholder="输入自定义角色名称"
                      value={customRole || formData.role}
                      onChange={(e) => {
                        setCustomRole(e.target.value);
                        onUpdateField('role', e.target.value);
                      }}
                      style={{ borderRadius: 8 }}
                      prefix={<EditOutlined style={{ color: '#94a3b8' }} />}
                    />
                  </Col>
                )}
              </Row>
            </Form.Item>
          </Col>
        </Row>

        {/* 第2行：背景 + 任务 */}
        <Row gutter={20}>
          <Col xs={24} md={12}>
            <Form.Item
              label={<Space size={4}><Text strong style={{ fontSize: 13 }}>背景 Context</Text></Space>}
              tooltip="补充任务上下文信息（可选，智能补全可自动推荐）"
            >
              <TextArea
                value={formData.context}
                onChange={(e) => onUpdateField('context', e.target.value)}
                placeholder="例如：企业级后端开发环境，使用 FastAPI + PostgreSQL 技术栈，团队规模 5 人..."
                rows={3}
                showCount
                maxLength={500}
                style={{ borderRadius: 8, fontSize: 13 }}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              label={<Space size={4}><Text strong style={{ fontSize: 13, color: '#ef4444' }}>*</Text><Text strong style={{ fontSize: 13 }}>任务 Task</Text></Space>}
              tooltip="描述你希望AI完成的具体任务（必填）"
              required
            >
              <TextArea
                value={formData.task}
                onChange={(e) => onUpdateField('task', e.target.value)}
                placeholder="例如：设计一套支持 JWT 认证和 RBAC 权限控制的 RESTful API，包含用户注册、登录、角色管理接口..."
                rows={3}
                showCount
                maxLength={500}
                style={{ borderRadius: 8, fontSize: 13 }}
              />
            </Form.Item>
          </Col>
        </Row>

        {/* 第3行：约束 + 输出格式 + 示例 */}
        <Row gutter={20}>
          <Col xs={24} md={12}>
            <Form.Item
              label={<Space size={4}><Text strong style={{ fontSize: 13 }}>规则 Constraints</Text></Space>}
              tooltip="对AI输出的限制条件（可选，智能补全可自动推荐）"
            >
              <TextArea
                value={formData.constraints}
                onChange={(e) => onUpdateField('constraints', e.target.value)}
                placeholder="例如：必须输出完整可运行代码、不允许编造数据、输出标准 JSON 格式..."
                rows={2}
                showCount
                maxLength={300}
                style={{ borderRadius: 8, fontSize: 13 }}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item label={<Text strong style={{ fontSize: 13 }}>输出格式</Text>} tooltip="指定AI输出的格式">
              <Select
                value={formData.output_format}
                onChange={(v) => onUpdateField('output_format', v)}
                options={FORMAT_OPTIONS.map((f) => ({ label: f, value: f }))}
                style={{ borderRadius: 8 }}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item label={<Text strong style={{ fontSize: 13 }}>示例 Example</Text>} tooltip="提供输入/输出示例（可选）">
              <TextArea
                value={formData.example}
                onChange={(e) => onUpdateField('example', e.target.value)}
                placeholder="输入: ...  输出: ..."
                rows={2}
                maxLength={300}
                style={{ borderRadius: 8, fontSize: 13 }}
              />
            </Form.Item>
          </Col>
        </Row>

        <Divider style={{ margin: '16px 0 20px', borderColor: '#e8ecf1' }} />

        {/* 操作按钮 */}
        <Row justify="center" gutter={16}>
          <Col>
            <Button
              type="primary"
              icon={<ExperimentOutlined />}
              onClick={onGenerate}
              loading={loading}
              size="large"
              style={{
                minWidth: 200,
                height: 44,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                border: 'none',
                fontSize: 15,
                fontWeight: 600,
                boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
              }}
            >
              生成 Prompt
            </Button>
          </Col>
          <Col>
            <Button
              icon={<CopyOutlined />}
              onClick={onCopy}
              size="large"
              disabled={!generatedPrompt}
              style={{ height: 44, borderRadius: 10, fontSize: 14 }}
            >
              复制结果
            </Button>
          </Col>
        </Row>
      </Form>
    </Card>
  );
}

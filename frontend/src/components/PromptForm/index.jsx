/** Prompt 生成表单组件 — 科研平台风格 */
import React, { useState, useEffect } from 'react';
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
  { label: '豆包 (Doubao)', value: '豆包' },
  { label: '通义千问 (Qwen)', value: '通义千问' },
  { label: '文心一言 (ERNIE)', value: '文心一言' },
  { label: 'Kimi (Moonshot)', value: 'Kimi' },
  { label: '百川 (Baichuan)', value: '百川' },
  { label: '自定义模型', value: '__custom__' },  // 选中后弹出输入框手动填写
];

// 预设模型 value 列表（不含 __custom__），用于判断是否为自定义模式
const PRESET_MODEL_VALUES = MODEL_OPTIONS.filter(o => o.value !== '__custom__').map(o => o.value);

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
  onAutoCompleteContext,
  onAutoCompleteConstraints,
  onReset,
  loading,
  onCopy,
  generatedPrompt,
}) {
  // ─── 自定义角色输入状态 ───
  const [customRole, setCustomRole] = useState('');           // 自定义角色输入框的临时文本
  const [isCustomRoleMode, setIsCustomRoleMode] = useState(false); // 是否处于"自定义角色"输入模式
  // 判断当前角色值是否为用户手动输入的自定义角色（不在预设列表中）
  const isCustomRole = formData.role && !ROLE_OPTIONS.includes(formData.role);

  // ─── 自定义模型输入状态 ───
  const [customModel, setCustomModel] = useState('');         // 自定义模型输入框的临时文本
  // 判断当前模型值是否为用户手动输入的自定义模型
  const isCustomModel = formData.model_target && !PRESET_MODEL_VALUES.includes(formData.model_target);

  // ─── 当外部（如重置按钮）修改 formData 时，同步清理自定义输入状态 ───
  useEffect(() => {
    // 模型变为预设值或清空时，清空自定义模型输入
    if (!formData.model_target || PRESET_MODEL_VALUES.includes(formData.model_target)) {
      setCustomModel('');
    }
    // 角色变为预设值或清空时，清空自定义角色输入并退出自定义模式
    if (!formData.role || ROLE_OPTIONS.includes(formData.role)) {
      setCustomRole('');
      setIsCustomRoleMode(false);
    }
  }, [formData.model_target, formData.role]);

  /** 处理角色选择 */
  const handleRoleChange = (value) => {
    if (value === '__custom__') {
      // 用户点击了"自定义角色"选项，进入自定义输入模式
      setIsCustomRoleMode(true);
      onUpdateField('role', '');
      setCustomRole('');
    } else {
      // 用户选择了预设角色，退出自定义模式
      setIsCustomRoleMode(false);
      onUpdateField('role', value);
      setCustomRole('');
    }
  };

  /** 自定义角色输入确认（失焦时触发） */
  const handleCustomRoleBlur = () => {
    const trimmed = customRole.trim();
    if (trimmed) {
      onUpdateField('role', trimmed);
    }
  };

  /** 处理模型选择 */
  const handleModelChange = (value) => {
    if (value === '__custom__') {
      // 用户点击了"自定义模型"选项，进入自定义输入模式
      onUpdateField('model_target', '');
      setCustomModel('');
    } else {
      // 用户选择了预设模型
      onUpdateField('model_target', value);
      setCustomModel('');
    }
  };

  /** 自定义模型输入确认（失焦时触发） */
  const handleCustomModelBlur = () => {
    const trimmed = customModel.trim();
    if (trimmed) {
      onUpdateField('model_target', trimmed);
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
              {/* 模型选择：预设列表 + 自定义输入；空值或自定义值时高亮"自定义模型" */}
              <Select
                value={(!formData.model_target || isCustomModel) ? '__custom__' : formData.model_target}
                onChange={handleModelChange}
                options={MODEL_OPTIONS}
                placeholder="选择目标大模型"
                style={{ borderRadius: 8 }}
              />
              {/* 自定义模型输入框：选中"自定义模型"或 model_target 不在预设列表时显示 */}
              {(!formData.model_target || isCustomModel) && (
                <Input
                  placeholder="输入自定义模型名称，例如：Llama、Mistral、GroK..."
                  value={customModel || (isCustomModel ? formData.model_target : '')}
                  onChange={(e) => {
                    setCustomModel(e.target.value);
                    onUpdateField('model_target', e.target.value);
                  }}
                  onBlur={handleCustomModelBlur}
                  style={{ borderRadius: 8, marginTop: 8 }}
                  prefix={<EditOutlined style={{ color: '#94a3b8' }} />}
                />
              )}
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
                    value={isCustomRole || isCustomRoleMode ? '__custom__' : (formData.role || undefined)}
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
                {/* 自定义角色输入框：处于自定义模式或角色不在预设列表中时显示 */}
                {(isCustomRoleMode || isCustomRole) && (
                  <Col flex="200px">
                    <Input
                      placeholder="输入自定义角色名称"
                      value={customRole || formData.role}
                      onChange={(e) => {
                        setCustomRole(e.target.value);
                        onUpdateField('role', e.target.value);
                      }}
                      onBlur={handleCustomRoleBlur}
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
              label={
                <Space size={4}>
                  <Text strong style={{ fontSize: 13 }}>背景 Context</Text>
                  <Tooltip title="根据已填角色智能补全背景">
                    <Button
                      type="link" size="small" icon={<BulbOutlined />}
                      onClick={(e) => { e.stopPropagation(); onAutoCompleteContext(); }}
                      style={{ padding: 0, fontSize: 11, height: 20 }}
                    >补全</Button>
                  </Tooltip>
                </Space>
              }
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
              label={
                <Space size={4}>
                  <Text strong style={{ fontSize: 13 }}>规则 Constraints</Text>
                  <Tooltip title="根据已填任务智能补全规则">
                    <Button
                      type="link" size="small" icon={<BulbOutlined />}
                      onClick={(e) => { e.stopPropagation(); onAutoCompleteConstraints(); }}
                      style={{ padding: 0, fontSize: 11, height: 20 }}
                    >补全</Button>
                  </Tooltip>
                </Space>
              }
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

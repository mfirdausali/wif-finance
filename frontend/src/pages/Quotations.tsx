import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  DatePicker,
  message,
  Tag,
  Space,
  Card,
} from 'antd';
import { PlusOutlined, MinusCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { quotationApi, adminRateApi } from '../services/api';

const { TextArea } = Input;

const Quotations: React.FC = () => {
  const [quotations, setQuotations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [adminRate, setAdminRate] = useState<number | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadQuotations();
    loadAdminRate();
  }, []);

  const loadQuotations = async () => {
    try {
      setLoading(true);
      const response = await quotationApi.getAll();
      setQuotations(response.data.quotations);
    } catch (err) {
      message.error('Failed to load quotations');
    } finally {
      setLoading(false);
    }
  };

  const loadAdminRate = async () => {
    try {
      const response = await adminRateApi.get();
      setAdminRate(response.data.rate);
    } catch (err) {
      message.warning('Admin rate not set');
    }
  };

  const handleCreate = async (values: any) => {
    try {
      await quotationApi.create({
        quote_number: values.quote_number,
        quote_date: values.quote_date.format('YYYY-MM-DD'),
        customer_name: values.customer_name,
        customer_email: values.customer_email,
        markup_percentage: values.markup_percentage,
        notes: values.notes,
        items: values.items || [],
      });
      message.success('Quotation created successfully');
      setModalVisible(false);
      form.resetFields();
      loadQuotations();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed to create quotation');
    }
  };

  const columns = [
    { title: 'Quote #', dataIndex: 'quote_number', key: 'quote_number' },
    { title: 'Date', dataIndex: 'quote_date', key: 'quote_date' },
    { title: 'Customer', dataIndex: 'customer_name', key: 'customer_name' },
    {
      title: 'Total (JPY)',
      dataIndex: 'total_jpy',
      key: 'total_jpy',
      render: (val: number) => `¥${val.toFixed(2)}`,
    },
    {
      title: 'Cost (MYR)',
      dataIndex: 'total_myr_cost',
      key: 'total_myr_cost',
      render: (val: number) => `MYR ${val.toFixed(2)}`,
    },
    {
      title: 'Markup',
      dataIndex: 'markup_percentage',
      key: 'markup_percentage',
      render: (val: number) => `${val}%`,
    },
    {
      title: 'Sales (MYR)',
      dataIndex: 'total_myr_sales',
      key: 'total_myr_sales',
      render: (val: number) => `MYR ${val.toFixed(2)}`,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: any = { draft: 'default', sent: 'blue', accepted: 'green', invoiced: 'purple' };
        return <Tag color={colors[status]}>{status.toUpperCase()}</Tag>;
      },
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h1>Quotations</h1>
          <p style={{ color: '#666' }}>Sales quotations with markup (uses Admin Rate)</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
          Create Quotation
        </Button>
      </div>

      <Table dataSource={quotations} columns={columns} rowKey="id" loading={loading} />

      <Modal
        title="Create Quotation"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={800}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate} initialValues={{ markup_percentage: 20 }}>
          <Form.Item name="quote_number" label="Quote Number" rules={[{ required: true }]}>
            <Input placeholder="Q-2024-001" />
          </Form.Item>
          <Form.Item name="quote_date" label="Quote Date" rules={[{ required: true }]} initialValue={dayjs()}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="customer_name" label="Customer Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="customer_email" label="Customer Email">
            <Input type="email" />
          </Form.Item>
          <Form.Item name="markup_percentage" label="Markup %" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>

          <Card title="Line Items" size="small" style={{ marginBottom: 16 }}>
            <Form.List name="items">
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => (
                    <Space key={field.key} align="baseline" style={{ display: 'flex', marginBottom: 8 }}>
                      <Form.Item {...field} name={[field.name, 'description']} rules={[{ required: true }]}>
                        <Input placeholder="Description" style={{ width: 300 }} />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'amount_jpy']} rules={[{ required: true }]}>
                        <InputNumber placeholder="JPY Amount" min={0} style={{ width: 150 }} />
                      </Form.Item>
                      <MinusCircleOutlined onClick={() => remove(field.name)} />
                    </Space>
                  ))}
                  <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                    Add Item
                  </Button>
                </>
              )}
            </Form.List>
          </Card>

          <Form.Item name="notes" label="Notes">
            <TextArea rows={2} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Create
              </Button>
              <Button onClick={() => setModalVisible(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Quotations;

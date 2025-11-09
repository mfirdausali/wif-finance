import React, { useEffect, useState } from 'react';
import {
  Card,
  Form,
  Input,
  Button,
  Table,
  DatePicker,
  Space,
  message,
  Popconfirm,
  Row,
  Col,
  Statistic,
} from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { adminRateApi, spotRateApi } from '../services/api';

const AdminRates: React.FC = () => {
  const [adminRateForm] = Form.useForm();
  const [spotRateForm] = Form.useForm();
  const [currentAdminRate, setCurrentAdminRate] = useState<number | null>(null);
  const [spotRates, setSpotRates] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAdminRate();
    loadSpotRates();
  }, []);

  const loadAdminRate = async () => {
    try {
      const response = await adminRateApi.get();
      const rate = response.data.rate;
      setCurrentAdminRate(rate);
      adminRateForm.setFieldsValue({ rate });
    } catch (err: any) {
      if (err.response?.status === 404) {
        message.info('Admin rate not set yet');
      }
    }
  };

  const loadSpotRates = async () => {
    try {
      setLoading(true);
      const response = await spotRateApi.getAll();
      setSpotRates(response.data.rates);
    } catch (err) {
      message.error('Failed to load spot rates');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminRateUpdate = async (values: any) => {
    try {
      await adminRateApi.update(values.rate);
      message.success('Admin rate updated successfully');
      loadAdminRate();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed to update admin rate');
    }
  };

  const handleSpotRateCreate = async (values: any) => {
    try {
      await spotRateApi.create({
        rate_date: values.rate_date.format('YYYY-MM-DD'),
        rate: values.rate,
      });
      message.success('Spot rate saved successfully');
      spotRateForm.resetFields();
      loadSpotRates();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed to save spot rate');
    }
  };

  const handleDeleteSpotRate = async (id: number) => {
    try {
      await spotRateApi.delete(id);
      message.success('Spot rate deleted successfully');
      loadSpotRates();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed to delete spot rate');
    }
  };

  const columns = [
    {
      title: 'Date',
      dataIndex: 'rate_date',
      key: 'rate_date',
      sorter: (a: any, b: any) => dayjs(a.rate_date).unix() - dayjs(b.rate_date).unix(),
      defaultSortOrder: 'descend' as const,
    },
    {
      title: 'Rate (1 JPY = X MYR)',
      dataIndex: 'rate',
      key: 'rate',
      render: (rate: number) => rate.toFixed(6),
    },
    {
      title: 'Example (100 JPY)',
      key: 'example',
      render: (_: any, record: any) => `MYR ${(record.rate * 100).toFixed(2)}`,
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Popconfirm
          title="Are you sure you want to delete this spot rate?"
          onConfirm={() => handleDeleteSpotRate(record.id)}
          okText="Yes"
          cancelText="No"
        >
          <Button type="link" danger icon={<DeleteOutlined />}>
            Delete
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      <h1>Exchange Rate Management</h1>
      <p style={{ color: '#666', marginBottom: 24 }}>
        Manage admin rate (for quotations) and historical spot rates (for vouchers)
      </p>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={12}>
          <Card title="Admin Rate (for Quotations)" bordered>
            <p style={{ marginBottom: 16, color: '#666' }}>
              This rate is used for all quotations to provide a conservative cost estimate with built-in buffer.
            </p>
            {currentAdminRate !== null && (
              <Statistic
                title="Current Admin Rate"
                value={currentAdminRate}
                precision={6}
                suffix="MYR per JPY"
                style={{ marginBottom: 16 }}
              />
            )}
            <Form form={adminRateForm} layout="inline" onFinish={handleAdminRateUpdate}>
              <Form.Item
                name="rate"
                label="New Rate"
                rules={[{ required: true, message: 'Please enter rate' }]}
              >
                <Input
                  type="number"
                  step="0.000001"
                  placeholder="e.g., 0.030000"
                  style={{ width: 200 }}
                />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit">
                  Update Admin Rate
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Add Historical Spot Rate" bordered>
            <p style={{ marginBottom: 16, color: '#666' }}>
              Add the actual market spot rate for a specific date. This is used when creating payment vouchers.
            </p>
            <Form form={spotRateForm} layout="vertical" onFinish={handleSpotRateCreate}>
              <Form.Item
                name="rate_date"
                label="Date"
                rules={[{ required: true, message: 'Please select date' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item
                name="rate"
                label="Spot Rate (1 JPY = X MYR)"
                rules={[{ required: true, message: 'Please enter rate' }]}
              >
                <Input
                  type="number"
                  step="0.000001"
                  placeholder="e.g., 0.029500"
                  addonAfter="MYR"
                />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" icon={<PlusOutlined />} block>
                  Add Spot Rate
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>
      </Row>

      <Card title="Historical Spot Rates">
        <Table
          dataSource={spotRates}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default AdminRates;

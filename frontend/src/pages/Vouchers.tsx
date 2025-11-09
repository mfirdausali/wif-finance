import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  DatePicker,
  Select,
  message,
  Tag,
  Space,
  Card,
} from 'antd';
import { PlusOutlined, DollarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { voucherApi, vendorApi } from '../services/api';

const { TextArea } = Input;

const Vouchers: React.FC = () => {
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<any>(null);
  const [createForm] = Form.useForm();
  const [paymentForm] = Form.useForm();

  useEffect(() => {
    loadVouchers();
    loadVendors();
  }, []);

  const loadVouchers = async () => {
    try {
      setLoading(true);
      const response = await voucherApi.getAll();
      setVouchers(response.data.vouchers);
    } catch (err) {
      message.error('Failed to load vouchers');
    } finally {
      setLoading(false);
    }
  };

  const loadVendors = async () => {
    try {
      const response = await vendorApi.getAll();
      setVendors(response.data.vendors);
    } catch (err) {
      message.error('Failed to load vendors');
    }
  };

  const handleCreateVoucher = async (values: any) => {
    try {
      await voucherApi.create({
        vendor_id: values.vendor_id,
        bill_date: values.bill_date.format('YYYY-MM-DD'),
        amount_foreign: values.amount_foreign,
        notes: values.notes,
      });
      message.success('Payment voucher created successfully');
      setCreateModalVisible(false);
      createForm.resetFields();
      loadVouchers();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed to create voucher');
    }
  };

  const handleOpenPaymentModal = (voucher: any) => {
    setSelectedVoucher(voucher);
    paymentForm.resetFields();
    paymentForm.setFieldsValue({
      payment_date: dayjs(),
      cash_paid_functional: voucher.amount_functional,
    });
    setPaymentModalVisible(true);
  };

  const handleRecordPayment = async (values: any) => {
    try {
      const response = await voucherApi.recordPayment(selectedVoucher.id, {
        payment_date: values.payment_date.format('YYYY-MM-DD'),
        cash_paid_functional: values.cash_paid_functional,
        payment_method: values.payment_method,
        notes: values.notes,
      });

      const fxSummary = response.data.fx_summary;
      const fxMessage = `Payment recorded! ${fxSummary.result}: MYR ${Math.abs(fxSummary.fx_gain_loss).toFixed(2)}`;

      if (fxSummary.fx_gain_loss > 0) {
        message.success(fxMessage);
      } else if (fxSummary.fx_gain_loss < 0) {
        message.warning(fxMessage);
      } else {
        message.info('Payment recorded with no FX impact');
      }

      setPaymentModalVisible(false);
      loadVouchers();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed to record payment');
    }
  };

  const columns = [
    {
      title: 'Vendor',
      dataIndex: ['vendor', 'name'],
      key: 'vendor',
    },
    {
      title: 'Bill Date',
      dataIndex: 'bill_date',
      key: 'bill_date',
    },
    {
      title: 'Amount (JPY)',
      dataIndex: 'amount_foreign',
      key: 'amount_foreign',
      render: (val: number) => `¥${val.toFixed(2)}`,
    },
    {
      title: 'Spot Rate',
      dataIndex: 'spot_rate',
      key: 'spot_rate',
      render: (val: number) => val.toFixed(6),
    },
    {
      title: 'Amount (MYR)',
      dataIndex: 'amount_functional',
      key: 'amount_functional',
      render: (val: number) => `MYR ${val.toFixed(2)}`,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'paid' ? 'green' : 'orange'}>{status.toUpperCase()}</Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) =>
        record.status === 'unpaid' ? (
          <Button
            type="primary"
            size="small"
            icon={<DollarOutlined />}
            onClick={() => handleOpenPaymentModal(record)}
          >
            Record Payment
          </Button>
        ) : (
          <Tag color="green">Paid</Tag>
        ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h1>Payment Vouchers</h1>
          <p style={{ color: '#666' }}>Bills from Japanese vendors (in JPY)</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalVisible(true)}>
          Create Voucher
        </Button>
      </div>

      <Table dataSource={vouchers} columns={columns} rowKey="id" loading={loading} />

      {/* Create Voucher Modal */}
      <Modal
        title="Create Payment Voucher"
        open={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        footer={null}
        width={600}
      >
        <Card size="small" style={{ marginBottom: 16, background: '#f0f2f5' }}>
          <p style={{ margin: 0, fontSize: 12 }}>
            <strong>Note:</strong> A spot rate must exist for the bill date. The system will automatically
            calculate the MYR amount using the spot rate.
          </p>
        </Card>
        <Form form={createForm} layout="vertical" onFinish={handleCreateVoucher}>
          <Form.Item name="vendor_id" label="Vendor" rules={[{ required: true }]}>
            <Select placeholder="Select vendor">
              {vendors.map((v) => (
                <Select.Option key={v.id} value={v.id}>
                  {v.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="bill_date" label="Bill Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="amount_foreign" label="Amount (JPY)" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} placeholder="e.g., 50000" />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <TextArea rows={3} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Create Voucher
              </Button>
              <Button onClick={() => setCreateModalVisible(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Record Payment Modal */}
      <Modal
        title="Record Payment"
        open={paymentModalVisible}
        onCancel={() => setPaymentModalVisible(false)}
        footer={null}
        width={600}
      >
        {selectedVoucher && (
          <>
            <Card size="small" style={{ marginBottom: 16, background: '#f0f2f5' }}>
              <p style={{ margin: 0 }}>
                <strong>Booked Amount:</strong> MYR {selectedVoucher.amount_functional.toFixed(2)}
              </p>
              <p style={{ margin: '4px 0 0 0', fontSize: 12, color: '#666' }}>
                The system will calculate FX Gain/Loss based on the difference between booked amount and
                actual payment.
              </p>
            </Card>
            <Form form={paymentForm} layout="vertical" onFinish={handleRecordPayment}>
              <Form.Item name="payment_date" label="Payment Date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item
                name="cash_paid_functional"
                label="Actual Amount Paid (MYR)"
                rules={[{ required: true }]}
              >
                <InputNumber min={0} style={{ width: '100%' }} placeholder="Enter actual MYR paid" />
              </Form.Item>
              <Form.Item name="payment_method" label="Payment Method">
                <Input placeholder="e.g., Bank Transfer, Credit Card" />
              </Form.Item>
              <Form.Item name="notes" label="Notes">
                <TextArea rows={2} />
              </Form.Item>
              <Form.Item>
                <Space>
                  <Button type="primary" htmlType="submit">
                    Record Payment
                  </Button>
                  <Button onClick={() => setPaymentModalVisible(false)}>Cancel</Button>
                </Space>
              </Form.Item>
            </Form>
          </>
        )}
      </Modal>
    </div>
  );
};

export default Vouchers;

import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, Select, message, Tag, Space } from 'antd';
import { PlusOutlined, FileAddOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { invoiceApi, quotationApi } from '../services/api';

const { TextArea } = Input;

const Invoices: React.FC = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [quotations, setQuotations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadInvoices();
    loadQuotations();
  }, []);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const response = await invoiceApi.getAll();
      setInvoices(response.data.invoices);
    } catch (err) {
      message.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  const loadQuotations = async () => {
    try {
      const response = await quotationApi.getAll({ status: 'accepted' });
      setQuotations(response.data.quotations);
    } catch (err) {
      message.error('Failed to load quotations');
    }
  };

  const handleCreateFromQuotation = async (values: any) => {
    try {
      await invoiceApi.createFromQuotation(values.quotation_id, {
        invoice_number: values.invoice_number,
        invoice_date: values.invoice_date.format('YYYY-MM-DD'),
        payment_due_date: values.payment_due_date?.format('YYYY-MM-DD'),
        notes: values.notes,
      });
      message.success('Invoice created from quotation successfully');
      setModalVisible(false);
      form.resetFields();
      loadInvoices();
      loadQuotations();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed to create invoice');
    }
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      await invoiceApi.updateStatus(id, status);
      message.success('Invoice status updated');
      loadInvoices();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const columns = [
    { title: 'Invoice #', dataIndex: 'invoice_number', key: 'invoice_number' },
    { title: 'Date', dataIndex: 'invoice_date', key: 'invoice_date' },
    { title: 'Customer', dataIndex: 'customer_name', key: 'customer_name' },
    {
      title: 'Total (MYR)',
      dataIndex: 'total_myr',
      key: 'total_myr',
      render: (val: number) => `MYR ${val.toFixed(2)}`,
    },
    {
      title: 'Due Date',
      dataIndex: 'payment_due_date',
      key: 'payment_due_date',
      render: (date: string) => date || 'N/A',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string, record: any) => (
        <Select
          value={status}
          onChange={(val) => handleUpdateStatus(record.id, val)}
          style={{ width: 100 }}
        >
          <Select.Option value="unpaid">
            <Tag color="orange">UNPAID</Tag>
          </Select.Option>
          <Select.Option value="paid">
            <Tag color="green">PAID</Tag>
          </Select.Option>
          <Select.Option value="cancelled">
            <Tag color="red">CANCELLED</Tag>
          </Select.Option>
        </Select>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h1>Invoices</h1>
          <p style={{ color: '#666' }}>Customer invoices (Revenue in MYR)</p>
        </div>
        <Button type="primary" icon={<FileAddOutlined />} onClick={() => setModalVisible(true)}>
          Create from Quotation
        </Button>
      </div>

      <Table dataSource={invoices} columns={columns} rowKey="id" loading={loading} />

      <Modal
        title="Create Invoice from Quotation"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateFromQuotation}>
          <Form.Item name="quotation_id" label="Select Quotation" rules={[{ required: true }]}>
            <Select placeholder="Select accepted quotation">
              {quotations.map((q) => (
                <Select.Option key={q.id} value={q.id}>
                  {q.quote_number} - {q.customer_name} (MYR {q.total_myr_sales.toFixed(2)})
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="invoice_number" label="Invoice Number" rules={[{ required: true }]}>
            <Input placeholder="INV-2024-001" />
          </Form.Item>
          <Form.Item name="invoice_date" label="Invoice Date" rules={[{ required: true }]} initialValue={dayjs()}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="payment_due_date" label="Payment Due Date">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <TextArea rows={2} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Create Invoice
              </Button>
              <Button onClick={() => setModalVisible(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Invoices;

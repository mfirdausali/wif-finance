import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, message, Popconfirm, Space } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { vendorApi } from '../services/api';

const Vendors: React.FC = () => {
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingVendor, setEditingVendor] = useState<any>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async () => {
    try {
      setLoading(true);
      const response = await vendorApi.getAll();
      setVendors(response.data.vendors);
    } catch (err) {
      message.error('Failed to load vendors');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingVendor(null);
    form.resetFields();
    form.setFieldsValue({ country: 'JP' });
    setModalVisible(true);
  };

  const handleEdit = (vendor: any) => {
    setEditingVendor(vendor);
    form.setFieldsValue(vendor);
    setModalVisible(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingVendor) {
        await vendorApi.update(editingVendor.id, values);
        message.success('Vendor updated successfully');
      } else {
        await vendorApi.create(values);
        message.success('Vendor created successfully');
      }
      setModalVisible(false);
      loadVendors();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await vendorApi.delete(id);
      message.success('Vendor deleted successfully');
      loadVendors();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed to delete vendor');
    }
  };

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Country', dataIndex: 'country', key: 'country' },
    { title: 'Email', dataIndex: 'contact_email', key: 'contact_email' },
    { title: 'Phone', dataIndex: 'contact_phone', key: 'contact_phone' },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            Edit
          </Button>
          <Popconfirm
            title="Are you sure?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>Vendors</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          Add Vendor
        </Button>
      </div>

      <Table dataSource={vendors} columns={columns} rowKey="id" loading={loading} />

      <Modal
        title={editingVendor ? 'Edit Vendor' : 'Add Vendor'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="country" label="Country">
            <Input placeholder="JP" />
          </Form.Item>
          <Form.Item name="contact_email" label="Email">
            <Input type="email" />
          </Form.Item>
          <Form.Item name="contact_phone" label="Phone">
            <Input />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingVendor ? 'Update' : 'Create'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Vendors;

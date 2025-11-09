import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Spin, Alert } from 'antd';
import { DollarOutlined, RiseOutlined, FallOutlined, FileTextOutlined } from '@ant-design/icons';
import { reportApi } from '../services/api';

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const response = await reportApi.dashboard();
      setData(response.data);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  }

  if (error) {
    return <Alert message="Error" description={error} type="error" showIcon />;
  }

  const { financial_summary, operational_summary } = data || {};

  return (
    <div>
      <h1>Dashboard</h1>
      <p style={{ color: '#666', marginBottom: 24 }}>
        Malaysia-Japan Transaction Finance System Overview
      </p>

      <h2>Financial Summary</h2>
      <Row gutter={16} style={{ marginBottom: 32 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Revenue"
              value={financial_summary?.total_revenue || 0}
              precision={2}
              prefix="MYR"
              valueStyle={{ color: '#3f8600' }}
              suffix={<RiseOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total COGS"
              value={financial_summary?.total_cogs || 0}
              precision={2}
              prefix="MYR"
              valueStyle={{ color: '#cf1322' }}
              suffix={<FallOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="FX Gain/Loss"
              value={financial_summary?.total_fx_gain_loss || 0}
              precision={2}
              prefix="MYR"
              valueStyle={{
                color: financial_summary?.total_fx_gain_loss >= 0 ? '#3f8600' : '#cf1322',
              }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Gross Profit"
              value={financial_summary?.gross_profit || 0}
              precision={2}
              prefix="MYR"
              valueStyle={{
                color: financial_summary?.gross_profit >= 0 ? '#3f8600' : '#cf1322',
              }}
            />
          </Card>
        </Col>
      </Row>

      <h2>Operational Summary</h2>
      <Row gutter={16}>
        <Col span={8}>
          <Card>
            <Statistic
              title="Unpaid Vouchers"
              value={operational_summary?.unpaid_vouchers?.count || 0}
              prefix={<FileTextOutlined />}
            />
            <p style={{ marginTop: 8, color: '#666' }}>
              Total: MYR {operational_summary?.unpaid_vouchers?.total_myr?.toFixed(2) || '0.00'}
            </p>
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Unpaid Invoices"
              value={operational_summary?.unpaid_invoices?.count || 0}
              prefix={<FileTextOutlined />}
            />
            <p style={{ marginTop: 8, color: '#666' }}>
              Total: MYR {operational_summary?.unpaid_invoices?.total_myr?.toFixed(2) || '0.00'}
            </p>
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Pending Quotations"
              value={operational_summary?.pending_quotations || 0}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;

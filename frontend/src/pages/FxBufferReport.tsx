import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Table, DatePicker, Button, Space, Alert } from 'antd';
import { SafetyOutlined, WarningOutlined } from '@ant-design/icons';
import { reportApi } from '../services/api';

const { RangePicker } = DatePicker;

const FxBufferReport: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<any[]>([]);

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async (startDate?: string, endDate?: string) => {
    try {
      setLoading(true);
      const response = await reportApi.fxBuffer({ start_date: startDate, end_date: endDate });
      setData(response.data);
    } catch (err) {
      console.error('Failed to load report', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    if (dateRange && dateRange.length === 2) {
      loadReport(dateRange[0].format('YYYY-MM-DD'), dateRange[1].format('YYYY-MM-DD'));
    } else {
      loadReport();
    }
  };

  const { summary, details } = data || {};

  return (
    <div>
      <h1>FX Buffer Report</h1>
      <p style={{ color: '#666', marginBottom: 24 }}>
        Compare Admin Rate (used in quotations) vs Spot Rate (actual vendor costs)
      </p>

      <Card style={{ marginBottom: 24 }}>
        <Space>
          <RangePicker value={dateRange} onChange={(dates) => setDateRange(dates || [])} />
          <Button type="primary" onClick={handleFilter}>
            Apply Filter
          </Button>
          <Button onClick={() => { setDateRange([]); loadReport(); }}>
            Clear
          </Button>
        </Space>
      </Card>

      {summary && (
        <>
          <Alert
            message={summary.interpretation}
            type={summary.fx_buffer >= 0 ? 'success' : 'warning'}
            icon={summary.fx_buffer >= 0 ? <SafetyOutlined /> : <WarningOutlined />}
            showIcon
            style={{ marginBottom: 24 }}
          />

          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col span={8}>
              <Card>
                <Statistic
                  title="Total Quoted (JPY)"
                  value={summary.total_quoted_jpy}
                  precision={2}
                  prefix="¥"
                />
                <Statistic
                  title="Total Cost at Admin Rate (MYR)"
                  value={summary.total_quoted_myr_cost}
                  precision={2}
                  prefix="MYR"
                  style={{ marginTop: 16 }}
                />
                <p style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
                  Avg Admin Rate: {summary.avg_admin_rate}
                </p>
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic
                  title="Total Vouchers (JPY)"
                  value={summary.total_voucher_jpy}
                  precision={2}
                  prefix="¥"
                />
                <Statistic
                  title="Total Cost at Spot Rate (MYR)"
                  value={summary.total_voucher_myr_cost}
                  precision={2}
                  prefix="MYR"
                  style={{ marginTop: 16 }}
                />
                <p style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
                  Avg Spot Rate: {summary.avg_spot_rate}
                </p>
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic
                  title="FX Buffer"
                  value={summary.fx_buffer}
                  precision={2}
                  prefix="MYR"
                  valueStyle={{ color: summary.fx_buffer >= 0 ? '#3f8600' : '#cf1322', fontWeight: 'bold' }}
                />
                <Statistic
                  title="Buffer Percentage"
                  value={summary.buffer_percentage}
                  precision={2}
                  suffix="%"
                  valueStyle={{ color: summary.fx_buffer >= 0 ? '#3f8600' : '#cf1322' }}
                  style={{ marginTop: 16 }}
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Card title="Quotations (Admin Rate Costs)">
                <Table
                  dataSource={details?.quotations}
                  rowKey="id"
                  size="small"
                  pagination={{ pageSize: 5 }}
                  columns={[
                    { title: 'Quote #', dataIndex: 'quote_number', key: 'quote_number' },
                    { title: 'Date', dataIndex: 'quote_date', key: 'quote_date' },
                    { title: 'Customer', dataIndex: 'customer_name', key: 'customer_name' },
                    {
                      title: 'JPY',
                      dataIndex: 'total_jpy',
                      key: 'total_jpy',
                      render: (val: number) => `¥${val.toFixed(2)}`,
                    },
                    {
                      title: 'Rate',
                      dataIndex: 'admin_rate',
                      key: 'admin_rate',
                      render: (val: number) => val.toFixed(6),
                    },
                    {
                      title: 'MYR Cost',
                      dataIndex: 'total_myr_cost',
                      key: 'total_myr_cost',
                      render: (val: number) => `MYR ${val.toFixed(2)}`,
                    },
                  ]}
                />
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Vouchers (Spot Rate Costs)">
                <Table
                  dataSource={details?.vouchers}
                  rowKey="id"
                  size="small"
                  pagination={{ pageSize: 5 }}
                  columns={[
                    { title: 'Vendor', dataIndex: 'vendor_name', key: 'vendor_name' },
                    { title: 'Bill Date', dataIndex: 'bill_date', key: 'bill_date' },
                    {
                      title: 'JPY',
                      dataIndex: 'amount_foreign',
                      key: 'amount_foreign',
                      render: (val: number) => `¥${val.toFixed(2)}`,
                    },
                    {
                      title: 'Rate',
                      dataIndex: 'spot_rate',
                      key: 'spot_rate',
                      render: (val: number) => val.toFixed(6),
                    },
                    {
                      title: 'MYR Cost',
                      dataIndex: 'amount_functional',
                      key: 'amount_functional',
                      render: (val: number) => `MYR ${val.toFixed(2)}`,
                    },
                  ]}
                />
              </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  );
};

export default FxBufferReport;

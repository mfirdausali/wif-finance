import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Table, DatePicker, Button, Space, Alert } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { reportApi } from '../services/api';

const { RangePicker } = DatePicker;

const ProfitabilityReport: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<any[]>([]);

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async (startDate?: string, endDate?: string) => {
    try {
      setLoading(true);
      const response = await reportApi.profitability({ start_date: startDate, end_date: endDate });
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
      <h1>Profitability Report</h1>
      <p style={{ color: '#666', marginBottom: 24 }}>
        Revenue - COGS + FX Gain/Loss = Gross Profit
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
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Total Revenue"
                  value={summary.total_revenue}
                  precision={2}
                  prefix="MYR"
                  valueStyle={{ color: '#3f8600' }}
                  suffix={<ArrowUpOutlined />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Total COGS"
                  value={summary.total_cogs}
                  precision={2}
                  prefix="MYR"
                  valueStyle={{ color: '#cf1322' }}
                  suffix={<ArrowDownOutlined />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="FX Gain/Loss"
                  value={summary.total_fx_gain_loss}
                  precision={2}
                  prefix="MYR"
                  valueStyle={{ color: summary.total_fx_gain_loss >= 0 ? '#3f8600' : '#cf1322' }}
                />
                <p style={{ marginTop: 8, fontSize: 12, color: '#666' }}>{summary.fx_result}</p>
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Gross Profit"
                  value={summary.gross_profit}
                  precision={2}
                  prefix="MYR"
                  valueStyle={{ color: summary.gross_profit >= 0 ? '#3f8600' : '#cf1322', fontWeight: 'bold' }}
                />
                <p style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
                  Margin: {summary.profit_margin_percentage}%
                </p>
              </Card>
            </Col>
          </Row>

          <Card title="Revenue Details (Invoices)" style={{ marginBottom: 16 }}>
            <Table
              dataSource={details?.invoices}
              rowKey="id"
              size="small"
              pagination={false}
              columns={[
                { title: 'Invoice #', dataIndex: 'invoice_number', key: 'invoice_number' },
                { title: 'Date', dataIndex: 'invoice_date', key: 'invoice_date' },
                { title: 'Customer', dataIndex: 'customer_name', key: 'customer_name' },
                {
                  title: 'Amount (MYR)',
                  dataIndex: 'total_myr',
                  key: 'total_myr',
                  render: (val: number) => `MYR ${val.toFixed(2)}`,
                },
              ]}
            />
          </Card>

          <Card title="COGS Details (Vouchers)" style={{ marginBottom: 16 }}>
            <Table
              dataSource={details?.vouchers}
              rowKey="id"
              size="small"
              pagination={false}
              columns={[
                { title: 'Vendor', dataIndex: 'vendor', key: 'vendor' },
                { title: 'Bill Date', dataIndex: 'bill_date', key: 'bill_date' },
                {
                  title: 'Amount (JPY)',
                  dataIndex: 'amount_jpy',
                  key: 'amount_jpy',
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
                  dataIndex: 'amount_myr',
                  key: 'amount_myr',
                  render: (val: number) => `MYR ${val.toFixed(2)}`,
                },
              ]}
            />
          </Card>

          <Card title="FX Gain/Loss Details">
            <Table
              dataSource={details?.fx_transactions}
              rowKey="id"
              size="small"
              pagination={false}
              columns={[
                { title: 'Vendor', dataIndex: 'vendor', key: 'vendor' },
                { title: 'Payment Date', dataIndex: 'payment_date', key: 'payment_date' },
                {
                  title: 'Booked (MYR)',
                  dataIndex: 'booked_amount',
                  key: 'booked_amount',
                  render: (val: number) => `MYR ${val.toFixed(2)}`,
                },
                {
                  title: 'Paid (MYR)',
                  dataIndex: 'paid_amount',
                  key: 'paid_amount',
                  render: (val: number) => `MYR ${val.toFixed(2)}`,
                },
                {
                  title: 'FX Impact',
                  dataIndex: 'fx_gain_loss',
                  key: 'fx_gain_loss',
                  render: (val: number) => (
                    <span style={{ color: val >= 0 ? '#3f8600' : '#cf1322' }}>
                      MYR {val.toFixed(2)}
                    </span>
                  ),
                },
                { title: 'Result', dataIndex: 'result', key: 'result' },
              ]}
            />
          </Card>
        </>
      )}
    </div>
  );
};

export default ProfitabilityReport;

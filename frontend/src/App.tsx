import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import {
  DashboardOutlined,
  SettingOutlined,
  DollarOutlined,
  FileTextOutlined,
  ShoppingOutlined,
  BarChartOutlined,
  TeamOutlined,
} from '@ant-design/icons';

// Pages
import Dashboard from './pages/Dashboard';
import AdminRates from './pages/AdminRates';
import Vendors from './pages/Vendors';
import Vouchers from './pages/Vouchers';
import Quotations from './pages/Quotations';
import Invoices from './pages/Invoices';
import ProfitabilityReport from './pages/ProfitabilityReport';
import FxBufferReport from './pages/FxBufferReport';

const { Header, Content, Sider } = Layout;

const App: React.FC = () => {
  return (
    <Router>
      <Layout style={{ minHeight: '100vh' }}>
        <Header style={{ display: 'flex', alignItems: 'center', background: '#001529' }}>
          <div style={{ color: 'white', fontSize: '20px', fontWeight: 'bold', marginRight: '50px' }}>
            WIF Finance System
          </div>
        </Header>
        <Layout>
          <Sider width={250} style={{ background: '#fff' }}>
            <Menu
              mode="inline"
              defaultSelectedKeys={['dashboard']}
              style={{ height: '100%', borderRight: 0 }}
            >
              <Menu.Item key="dashboard" icon={<DashboardOutlined />}>
                <Link to="/">Dashboard</Link>
              </Menu.Item>
              <Menu.SubMenu key="admin" icon={<SettingOutlined />} title="Admin">
                <Menu.Item key="rates">
                  <Link to="/admin/rates">Exchange Rates</Link>
                </Menu.Item>
                <Menu.Item key="vendors" icon={<TeamOutlined />}>
                  <Link to="/vendors">Vendors</Link>
                </Menu.Item>
              </Menu.SubMenu>
              <Menu.SubMenu key="transactions" icon={<DollarOutlined />} title="Transactions">
                <Menu.Item key="vouchers">
                  <Link to="/vouchers">Payment Vouchers</Link>
                </Menu.Item>
                <Menu.Item key="quotations">
                  <Link to="/quotations">Quotations</Link>
                </Menu.Item>
                <Menu.Item key="invoices">
                  <Link to="/invoices">Invoices</Link>
                </Menu.Item>
              </Menu.SubMenu>
              <Menu.SubMenu key="reports" icon={<BarChartOutlined />} title="Reports">
                <Menu.Item key="profitability">
                  <Link to="/reports/profitability">Profitability</Link>
                </Menu.Item>
                <Menu.Item key="fx-buffer">
                  <Link to="/reports/fx-buffer">FX Buffer</Link>
                </Menu.Item>
              </Menu.SubMenu>
            </Menu>
          </Sider>
          <Layout style={{ padding: '24px' }}>
            <Content
              style={{
                padding: 24,
                margin: 0,
                minHeight: 280,
                background: '#fff',
                borderRadius: '8px',
              }}
            >
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/admin/rates" element={<AdminRates />} />
                <Route path="/vendors" element={<Vendors />} />
                <Route path="/vouchers" element={<Vouchers />} />
                <Route path="/quotations" element={<Quotations />} />
                <Route path="/invoices" element={<Invoices />} />
                <Route path="/reports/profitability" element={<ProfitabilityReport />} />
                <Route path="/reports/fx-buffer" element={<FxBufferReport />} />
              </Routes>
            </Content>
          </Layout>
        </Layout>
      </Layout>
    </Router>
  );
};

export default App;

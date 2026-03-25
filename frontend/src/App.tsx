import { Layout, Menu, Typography } from "antd";
import { Link, Route, Routes, useLocation } from "react-router-dom";

import { useAuthUser } from "./auth/session";
import AuthControls from "./components/AuthControls";
import ProtectedRoute from "./components/ProtectedRoute";
import AddTrailPage from "./pages/AddTrailPage";
import TrailDetailsPage from "./pages/TrailDetailsPage";
import TrailsPage from "./pages/TrailsPage";

const { Content, Header } = Layout;
const { Title } = Typography;

const App = () => {
  const location = useLocation();
  const currentUser = useAuthUser();
  const menuItems = [
    {
      key: "/",
      label: <Link to="/">All Trails</Link>,
    },
    ...(currentUser
      ? [
          {
            key: "/trails/new",
            label: <Link to="/trails/new">Add a New Trail</Link>,
          },
        ]
      : []),
  ];
  const selectedKey =
    menuItems.find((item) => item.key === location.pathname)?.key ?? "/";

  return (
    <Layout className="app-shell">
      <Header className="app-header">
        <Title level={3} className="app-title">
          Hiking Trails App
        </Title>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[selectedKey]}
          items={menuItems}
          className="app-menu"
        />
        <AuthControls />
      </Header>
      <Content className="app-content">
        <Routes>
          <Route path="/" element={<TrailsPage />} />
          <Route path="/trails/:id" element={<TrailDetailsPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/trails/new" element={<AddTrailPage />} />
          </Route>
        </Routes>
      </Content>
    </Layout>
  );
};

export default App;

import { UserOutlined } from "@ant-design/icons";
import { Avatar, Button, Space, Typography } from "antd";
import { useState } from "react";

import { clearSession, useAuthUser } from "../auth/session";
import AuthModal from "./AuthModal";

const { Text } = Typography;

const AuthControls = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const currentUser = useAuthUser();

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleLogout = () => {
    clearSession();
    closeModal();
  };

  return (
    <>
      {currentUser ? (
        <Space size="small" className="app-auth-user">
          <Avatar size="small" icon={<UserOutlined />} />
          <Text className="app-auth-username">{currentUser.username}</Text>
          <Button
            type="link"
            className="app-auth-logout"
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Space>
      ) : (
        <Button type="primary" className="app-auth-button" onClick={openModal}>
          Login
        </Button>
      )}
      <AuthModal open={isModalOpen} onClose={closeModal} />
    </>
  );
};

export default AuthControls;

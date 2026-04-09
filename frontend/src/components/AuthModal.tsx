import { LockOutlined, MailOutlined, UserOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Alert, Button, Form, Input, Modal, Space, Tabs } from "antd";
import { useState } from "react";

import { loginUser, registerUser } from "../api/auth";
import { persistSession } from "../auth/session";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

interface LoginFormValues {
  identifier: string;
  password: string;
}

interface RegisterFormValues {
  username: string;
  email: string;
  password: string;
}

const AuthModal = ({ open, onClose }: AuthModalProps) => {
  const [activeTabKey, setActiveTabKey] = useState<"login" | "register">(
    "login"
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [loginForm] = Form.useForm<LoginFormValues>();
  const [registerForm] = Form.useForm<RegisterFormValues>();

  const resetModalState = () => {
    setAuthError(null);
    setActiveTabKey("login");
    loginForm.resetFields();
    registerForm.resetFields();
  };

  const closeModal = () => {
    resetModalState();
    onClose();
  };

  const loginMutation = useMutation({
    mutationFn: loginUser,
    onSuccess: ({ token, user }) => {
      persistSession(token, user);
      closeModal();
    },
    onError: (error: Error) => {
      setAuthError(error.message);
    },
  });

  const registerMutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (_, values) => {
      loginMutation.mutate({
        identifier: values.email,
        password: values.password,
      });
    },
    onError: (error: Error) => {
      setAuthError(error.message);
    },
  });

  const isSubmitting = loginMutation.isPending || registerMutation.isPending;

  const handleLogin = (values: LoginFormValues) => {
    setAuthError(null);
    loginMutation.mutate({
      identifier: values.identifier.trim(),
      password: values.password,
    });
  };

  const handleRegister = (values: RegisterFormValues) => {
    setAuthError(null);
    registerMutation.mutate({
      username: values.username.trim(),
      email: values.email.trim(),
      password: values.password,
    });
  };

  return (
    <Modal
      open={open}
      onCancel={closeModal}
      footer={null}
      title="Account Access"
      destroyOnHidden
    >
      <Space orientation="vertical" size="large" className="auth-modal-content">
        {authError && (
          <Alert
            type="error"
            showIcon
            title="Authentication failed"
            description={authError}
          />
        )}

        <Tabs
          activeKey={activeTabKey}
          onChange={(key) => {
            setAuthError(null);
            setActiveTabKey(key as "login" | "register");
          }}
          items={[
            {
              key: "login",
              label: "Login",
              children: (
                <Form
                  form={loginForm}
                  layout="vertical"
                  requiredMark={false}
                  onFinish={handleLogin}
                  disabled={isSubmitting}
                >
                  <Form.Item
                    label="Username or email"
                    name="identifier"
                    rules={[
                      {
                        required: true,
                        message: "Enter your username or email",
                      },
                    ]}
                  >
                    <Input
                      prefix={<UserOutlined />}
                      placeholder="Enter username or email"
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Password"
                    name="password"
                    rules={[{ required: true, message: "Enter your password" }]}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder="Enter password"
                      size="large"
                    />
                  </Form.Item>

                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    loading={loginMutation.isPending}
                  >
                    Login
                  </Button>
                </Form>
              ),
            },
            {
              key: "register",
              label: "Register",
              children: (
                <Form
                  form={registerForm}
                  layout="vertical"
                  requiredMark={false}
                  onFinish={handleRegister}
                  disabled={isSubmitting}
                >
                  <Form.Item
                    label="Username"
                    name="username"
                    rules={[{ required: true, message: "Choose a username" }]}
                  >
                    <Input
                      prefix={<UserOutlined />}
                      placeholder="Choose username"
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Email"
                    name="email"
                    rules={[
                      { required: true, message: "Enter your email" },
                      {
                        type: "email",
                        message: "Enter a valid email address",
                      },
                    ]}
                  >
                    <Input
                      prefix={<MailOutlined />}
                      placeholder="Enter email"
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Password"
                    name="password"
                    rules={[
                      { required: true, message: "Choose a password" },
                      { min: 6, message: "Use at least 6 characters" },
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder="Choose password"
                      size="large"
                    />
                  </Form.Item>

                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    loading={
                      registerMutation.isPending || loginMutation.isPending
                    }
                  >
                    Register
                  </Button>
                </Form>
              ),
            },
          ]}
        />
      </Space>
    </Modal>
  );
};

export default AuthModal;

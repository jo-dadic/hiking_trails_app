import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Typography,
} from "antd";
import { useNavigate } from "react-router-dom";

import { createTrail, fetchDifficultyLevels } from "../api/trails";
import { useAuthUser } from "../auth/session";
import type { DifficultyLevel } from "../types/trail";

const { Paragraph, Title } = Typography;

interface AddTrailFormValues {
  name: string;
  location: string;
  difficultyId: number;
  distanceKm: number;
  durationMinutes: number;
  description?: string;
}

const AddTrailPage = () => {
  const [form] = Form.useForm<AddTrailFormValues>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentUser = useAuthUser();
  const {
    data: difficultyLevels = [],
    isLoading: areDifficultyLevelsLoading,
    isError: areDifficultyLevelsError,
    error: difficultyLevelsError,
  } = useQuery<DifficultyLevel[], Error>({
    queryKey: ["difficulty-levels"],
    queryFn: fetchDifficultyLevels,
  });

  const createTrailMutation = useMutation({
    mutationFn: createTrail,
    onSuccess: async (trail) => {
      await queryClient.invalidateQueries({ queryKey: ["trails"] });
      form.resetFields();
      navigate(`/trails/${trail.id}`);
    },
  });

  const handleFinish = (values: AddTrailFormValues) => {
    if (!currentUser) {
      return;
    }

    createTrailMutation.mutate({
      ...values,
      description: values.description?.trim() || undefined,
    });
  };

  const difficultyOptions = difficultyLevels.map((difficultyLevel) => ({
    value: difficultyLevel.id,
    label: difficultyLevel.label,
  }));

  return (
    <Card className="page-card">
      <Space orientation="vertical" size="large" className="add-trail-content">
        <div>
          <Title level={2}>Add a New Trail</Title>
          <Paragraph>
            Create a new hiking trail entry with the core route information and
            an optional description.
          </Paragraph>
        </div>

        {!currentUser && (
          <Alert
            title="Only logged in users can add a new trail."
            type="warning"
            showIcon
          />
        )}

        {createTrailMutation.isError && (
          <Alert
            type="error"
            showIcon
            title="Could not create trail"
            description={createTrailMutation.error.message}
          />
        )}

        {areDifficultyLevelsError && (
          <Alert
            type="error"
            showIcon
            title="Could not load difficulty options"
            description={difficultyLevelsError.message}
          />
        )}

        <Form
          form={form}
          layout="vertical"
          className="add-trail-form"
          onFinish={handleFinish}
          requiredMark={false}
          disabled={
            !currentUser ||
            createTrailMutation.isPending ||
            areDifficultyLevelsError
          }
        >
          <div className="add-trail-grid">
            <Form.Item
              label="Trail name"
              name="name"
              rules={[{ required: true, message: "Enter the trail name" }]}
            >
              <Input placeholder="Medvednica Forest Loop" size="large" />
            </Form.Item>

            <Form.Item
              label="Location"
              name="location"
              rules={[{ required: true, message: "Enter the trail location" }]}
            >
              <Input placeholder="Zagreb, Croatia" size="large" />
            </Form.Item>

            <Form.Item
              label="Difficulty"
              name="difficultyId"
              rules={[{ required: true, message: "Select the difficulty" }]}
            >
              <Select
                size="large"
                placeholder="Choose difficulty"
                options={difficultyOptions}
                loading={areDifficultyLevelsLoading}
                disabled={
                  areDifficultyLevelsLoading || areDifficultyLevelsError
                }
                notFoundContent={
                  areDifficultyLevelsLoading
                    ? "Loading difficulty options..."
                    : "No options available"
                }
              />
            </Form.Item>

            <Form.Item
              label="Distance (km)"
              name="distanceKm"
              rules={[{ required: true, message: "Enter the distance" }]}
            >
              <InputNumber
                size="large"
                min={0.1}
                step={0.1}
                precision={1}
                placeholder="8.4"
                className="add-trail-number-input"
              />
            </Form.Item>

            <Form.Item
              label="Duration (minutes)"
              name="durationMinutes"
              rules={[{ required: true, message: "Enter the duration" }]}
            >
              <InputNumber
                size="large"
                min={1}
                step={5}
                placeholder="165"
                className="add-trail-number-input"
              />
            </Form.Item>
          </div>

          <Form.Item label="Description" name="description">
            <Input.TextArea
              rows={6}
              placeholder="Describe the route, terrain, scenery, or anything hikers should know."
            />
          </Form.Item>

          <Form.Item className="add-trail-actions">
            <Space size="middle">
              <Button
                type="primary"
                className="trails-search-button"
                htmlType="submit"
                loading={createTrailMutation.isPending}
              >
                Add trail
              </Button>
              <Button htmlType="button" onClick={() => form.resetFields()}>
                Reset
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Space>
    </Card>
  );
};

export default AddTrailPage;

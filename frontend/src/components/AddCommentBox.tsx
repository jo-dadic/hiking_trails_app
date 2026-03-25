import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert, Button, Form, Input, Space, Typography } from "antd";

import { createComment } from "../api/comments";
import { useAuthUser } from "../auth/session";

const { Text } = Typography;
const { TextArea } = Input;

interface AddCommentBoxProps {
  trailId: number;
}

interface AddCommentFormValues {
  content: string;
}

const AddCommentBox = ({ trailId }: AddCommentBoxProps) => {
  const [form] = Form.useForm<AddCommentFormValues>();
  const queryClient = useQueryClient();
  const currentUser = useAuthUser();

  const createCommentMutation = useMutation({
    mutationFn: createComment,
    onSuccess: async () => {
      form.resetFields();
      await queryClient.invalidateQueries({
        queryKey: ["trail-details", trailId],
      });
    },
  });

  const handleFinish = (values: AddCommentFormValues) => {
    if (!currentUser) {
      return;
    }

    createCommentMutation.mutate({
      trailId,
      content: values.content.trim(),
    });
  };

  return (
    <div className="add-comment-box">
      <Space
        orientation="vertical"
        size="middle"
        className="trail-details-content"
      >
        <Text strong>Add a Comment</Text>

        {!currentUser && (
          <Alert
            title="Only logged in users can comment."
            type="warning"
            showIcon
          />
        )}

        {createCommentMutation.isError && (
          <Alert
            title="Could not post comment"
            description={createCommentMutation.error.message}
            type="error"
            showIcon
          />
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          disabled={!currentUser || createCommentMutation.isPending}
        >
          <Form.Item
            name="content"
            rules={[{ required: true, message: "Write your comment first" }]}
          >
            <TextArea rows={4} placeholder="Write your comment here" />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={createCommentMutation.isPending}
            disabled={!currentUser}
            className="add-comment-button"
          >
            Post Comment
          </Button>
        </Form>
      </Space>
    </div>
  );
};

export default AddCommentBox;

import { Alert, Button, Input, Space, Typography } from "antd";

const { Text } = Typography;
const { TextArea } = Input;

const AddCommentBox = () => {
  return (
    <div className="add-comment-box">
      <Space orientation="vertical" size="middle" className="trail-details-content">
        <Text strong>Add a Comment</Text>
        <Alert
          title="Only logged in users can comment."
          type="warning"
          showIcon
        />
        <TextArea
          rows={4}
          placeholder="Write your comment here"
          disabled
        />
        <Button type="primary" disabled className="add-comment-button">
          Post Comment
        </Button>
      </Space>
    </div>
  );
};

export default AddCommentBox;

import { MessageOutlined } from "@ant-design/icons";
import { Avatar, Card, List, Space, Typography } from "antd";

import type { TrailComment } from "../types/comment";
import AddCommentBox from "./AddCommentBox";

const { Text, Title } = Typography;

interface TrailCommentsSectionProps {
  trailId: number;
  comments: TrailComment[];
}

const formatDate = (value: string): string =>
  new Date(value).toLocaleDateString();

const TrailCommentsSection = ({
  trailId,
  comments,
}: TrailCommentsSectionProps) => {
  return (
    <Card className="page-card trail-comments-card">
      <Space
        orientation="vertical"
        size="large"
        className="trail-details-content"
      >
        <div className="trail-comments-header">
          <Title level={3} className="trail-comments-title">
            <MessageOutlined className="trail-card-icon" />
            Comments
          </Title>
          <Text>{comments.length} total</Text>
        </div>

        <List
          dataSource={comments}
          renderItem={(comment) => (
            <List.Item className="trail-comment-item">
              <List.Item.Meta
                avatar={<Avatar>{comment.author.charAt(0)}</Avatar>}
                title={
                  <div className="trail-comment-meta">
                    <span>{comment.author}</span>
                    <Text type="secondary">
                      {formatDate(comment.createdAt)}
                    </Text>
                  </div>
                }
                description={comment.content}
              />
            </List.Item>
          )}
        />

        <AddCommentBox trailId={trailId} />
      </Space>
    </Card>
  );
};

export default TrailCommentsSection;

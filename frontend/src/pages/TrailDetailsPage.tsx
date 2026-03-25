import {
  CalendarOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  LeftOutlined,
  LineOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { Alert, Button, Card, Flex, Space, Spin, Tag, Typography } from "antd";
import { Link, useLocation, useParams } from "react-router-dom";

import { fetchTrailDetails } from "../api/trails";
import TrailCommentsSection from "../components/TrailCommentsSection";
import { getDifficultyStyle } from "../helpers/difficulty";
import type { TrailDetails } from "../types/trail";

const { Paragraph, Text, Title } = Typography;
const formatDate = (value: string): string =>
  new Date(value).toLocaleDateString();

const TrailDetailsPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const trailId = Number(id);
  const backSearch =
    typeof location.state?.fromSearch === "string"
      ? location.state.fromSearch
      : "";

  const {
    data: trailDetails,
    isLoading,
    isError,
    error,
  } = useQuery<TrailDetails, Error>({
    queryKey: ["trail-details", trailId],
    queryFn: () => fetchTrailDetails(trailId),
    enabled: Number.isInteger(trailId) && trailId > 0,
  });

  if (!Number.isInteger(trailId) || trailId <= 0) {
    return (
      <div className="page-card">
        <Alert
          title="Invalid trail"
          description="The trail ID in the URL is not valid."
          type="warning"
          showIcon
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <Flex
        className="page-card trails-page-state"
        justify="center"
        align="center"
      >
        <Spin size="large" />
      </Flex>
    );
  }

  if (isError || !trailDetails) {
    return (
      <div className="page-card">
        <Alert
          title="Could not load trail details"
          description={error?.message ?? "Unknown error"}
          type="error"
          showIcon
        />
      </div>
    );
  }

  const difficultyStyle = getDifficultyStyle(trailDetails.difficulty);

  return (
    <div className="trail-details-layout">
      <Card className="page-card trail-details-card">
        <Space
          orientation="vertical"
          size="large"
          className="trail-details-content"
        >
          <Button type="link" className="trail-back-button">
            <Link to={`/${backSearch}`}>
              <LeftOutlined /> Back to all trails
            </Link>
          </Button>

          <div className="trail-details-header">
            <div>
              <Title level={2} className="trail-details-title">
                {trailDetails.name}
              </Title>
              <Text
                className="trail-card-difficulty"
                style={{ color: difficultyStyle.textColor }}
              >
                Difficulty: {trailDetails.difficulty}
              </Text>
            </div>
            <Tag color={difficultyStyle.tagColor}>
              {trailDetails.difficulty}
            </Tag>
          </div>

          <div className="trail-details-meta">
            <Text>
              <EnvironmentOutlined className="trail-card-icon" />
              {trailDetails.location}
            </Text>
            <Text>
              <ClockCircleOutlined className="trail-card-icon" />
              {trailDetails.durationMinutes} min
            </Text>
            <Text>
              <LineOutlined className="trail-card-icon" />
              {trailDetails.distanceKm} km
            </Text>
            <Text>
              <CalendarOutlined className="trail-card-icon" />
              Added on {formatDate(trailDetails.createdAt)}
            </Text>
            <Text>
              <UserOutlined className="trail-card-icon" />
              Added by {trailDetails.author ?? "Unknown"}
            </Text>
          </div>

          <div>
            <Title level={4}>Description</Title>
            <Paragraph className="trail-details-description">
              {trailDetails.description}
            </Paragraph>
          </div>
        </Space>
      </Card>
      <TrailCommentsSection
        trailId={trailDetails.id}
        comments={trailDetails.comments}
      />
    </div>
  );
};

export default TrailDetailsPage;

import {
  CalendarOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  LineOutlined,
} from "@ant-design/icons";
import { Card, Tag, Typography } from "antd";
import { Link, useLocation } from "react-router-dom";

import { getDifficultyStyle } from "../helpers/difficulty";
import type { Trail } from "../types/trail";

const { Paragraph, Text, Title } = Typography;

interface TrailCardProps {
  trail: Trail;
}

const formatCreatedAt = (value: string): string =>
  new Date(value).toLocaleDateString();

const TrailCard = ({ trail }: TrailCardProps) => {
  const location = useLocation();
  const difficultyStyle = getDifficultyStyle(trail.difficulty);

  return (
    <Card className="trail-card" hoverable>
      <Link
        to={`/trails/${trail.id}`}
        state={{ fromSearch: location.search }}
        className="trail-card-link"
      >
        <div className="trail-card-content">
          <div className="trail-card-header">
            <Title level={4} className="trail-card-title">
              {trail.name}
            </Title>
            <Tag color={difficultyStyle.tagColor}>{trail.difficulty}</Tag>
          </div>

          <div className="trail-card-meta">
            <Text
              className="trail-card-meta-item trail-card-difficulty"
              style={{ color: difficultyStyle.textColor }}
            >
              Difficulty: {trail.difficulty}
            </Text>
            <Text
              className="trail-card-meta-item"
              ellipsis={{ tooltip: trail.location }}
            >
              <EnvironmentOutlined className="trail-card-icon" />{" "}
              {trail.location}
            </Text>
            <Text className="trail-card-meta-item">
              <ClockCircleOutlined className="trail-card-icon" />{" "}
              {trail.durationMinutes} min
            </Text>
            <Text className="trail-card-meta-item">
              <LineOutlined className="trail-card-icon" /> {trail.distanceKm} km
            </Text>
          </div>

          <Paragraph className="trail-card-date">
            <CalendarOutlined className="trail-card-icon" /> Added on{" "}
            {formatCreatedAt(trail.createdAt)}
          </Paragraph>
        </div>
      </Link>
    </Card>
  );
};

export default TrailCard;

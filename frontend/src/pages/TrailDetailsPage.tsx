import {
  CalendarOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  LeftOutlined,
  LineOutlined,
} from "@ant-design/icons";
import { Alert, Button, Card, Space, Tag, Typography } from "antd";
import { Link, useLocation, useParams } from "react-router-dom";
import TrailCommentsSection from "../components/TrailCommentsSection";
import { getDifficultyStyle } from "../helpers/difficulty";
import { getMockTrailDetails } from "../mocks/trailDetails";
import type { Trail } from "../types/trail";

const { Paragraph, Text, Title } = Typography;
const formatDate = (value: string): string => new Date(value).toLocaleDateString();

const TrailDetailsPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const trail = location.state?.trail as Trail | undefined;

  if (!trail || trail.id !== Number(id)) {
    return (
      <div className='page-card'>
        <Alert
          title='Trail details unavailable'
          description='Open this page by clicking a trail card from the All Trails page.'
          type='warning'
          showIcon
        />
      </div>
    );
  }

  const trailDetails = getMockTrailDetails(trail);
  const difficultyStyle = getDifficultyStyle(trailDetails.difficulty);

  return (
    <div className='trail-details-layout'>
      <Card className='page-card trail-details-card'>
        <Space
          orientation='vertical'
          size='large'
          className='trail-details-content'
        >
          <Button type='link' className='trail-back-button'>
            <Link to='/'>
              <LeftOutlined /> Back to all trails
            </Link>
          </Button>

          <div className='trail-details-header'>
            <div>
              <Title level={2} className='trail-details-title'>
                {trailDetails.name}
              </Title>
              <Text
                className='trail-card-difficulty'
                style={{ color: difficultyStyle.textColor }}
              >
                Difficulty: {trailDetails.difficulty}
              </Text>
            </div>
            <Tag color={difficultyStyle.tagColor}>
              {trailDetails.difficulty}
            </Tag>
          </div>

          <div className='trail-details-meta'>
            <Text>
              <EnvironmentOutlined className='trail-card-icon' />
              {trailDetails.location}
            </Text>
            <Text>
              <ClockCircleOutlined className='trail-card-icon' />
              {trailDetails.durationMinutes} min
            </Text>
            <Text>
              <LineOutlined className='trail-card-icon' />
              {trailDetails.distanceKm} km
            </Text>
            <Text>
              <CalendarOutlined className='trail-card-icon' />
              Added on {formatDate(trailDetails.createdAt)}
            </Text>
          </div>

          <div>
            <Title level={4}>Description</Title>
            <Paragraph className='trail-details-description'>
              {trailDetails.description}
            </Paragraph>
          </div>
        </Space>
      </Card>
      <TrailCommentsSection comments={trailDetails.comments} />
    </div>
  );
};

export default TrailDetailsPage;

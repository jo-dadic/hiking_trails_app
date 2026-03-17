import { Card, Typography } from "antd";

const { Paragraph, Title } = Typography;

const AddTrailPage = () => {
  return (
    <Card className="page-card">
      <Title level={2}>Add a New Trail</Title>
      <Paragraph>
        This page will contain the form for creating a new hiking trail.
      </Paragraph>
    </Card>
  );
};

export default AddTrailPage;

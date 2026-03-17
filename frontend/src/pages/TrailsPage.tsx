import { useQuery } from "@tanstack/react-query";
import { Alert, Flex, List, Spin, Typography } from "antd";
import { fetchTrails } from "../api/trails";
import TrailCard from "../components/TrailCard";
import type { Trail } from "../types/trail";

const { Paragraph, Title } = Typography;

const TrailsPage = () => {
  const {
    data: trails = [],
    isLoading,
    isError,
    error,
  } = useQuery<Trail[], Error>({
    queryKey: ["trails"],
    queryFn: fetchTrails,
  });

  if (isLoading) {
    return (
      <Flex
        className='page-card trails-page-state'
        justify='center'
        align='center'
      >
        <Spin size='large' />
      </Flex>
    );
  }

  if (isError) {
    return (
      <div className='page-card'>
        <Alert
          title='Could not load trails'
          description={error.message}
          type='error'
          showIcon
        />
      </div>
    );
  }

  return (
    <div className='page-card'>
      <Title level={2}>All Trails</Title>
      <Paragraph>Explore the latest hiking trails added to the app.</Paragraph>

      <List
        className='trails-list'
        dataSource={trails}
        locale={{ emptyText: "No trails available yet." }}
        renderItem={(trail: Trail) => (
          <List.Item className='trails-list-item'>
            <TrailCard trail={trail} />
          </List.Item>
        )}
      />
    </div>
  );
};

export default TrailsPage;

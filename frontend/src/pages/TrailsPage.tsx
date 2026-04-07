import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Flex,
  Form,
  List,
  Select,
  Space,
  Spin,
  Typography,
} from "antd";
import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import { fetchDifficultyLevels, fetchTrails } from "../api/trails";
import TrailCard from "../components/TrailCard";
import type { DifficultyLevel, Trail } from "../types/trail";

const { Paragraph, Title } = Typography;

const FILTER_BUCKET_VALUES = new Set(["short", "medium", "long"]);

interface TrailFiltersFormValues {
  difficulty?: string;
  duration?: "short" | "medium" | "long";
  distance?: "short" | "medium" | "long";
}

const readFiltersFromSearchParams = (
  searchParams: URLSearchParams
): TrailFiltersFormValues => {
  const difficulty = searchParams.get("difficulty") || undefined;
  const durationParam = searchParams.get("duration");
  const distanceParam = searchParams.get("distance");

  return {
    difficulty,
    duration: FILTER_BUCKET_VALUES.has(durationParam ?? "")
      ? (durationParam as TrailFiltersFormValues["duration"])
      : undefined,
    distance: FILTER_BUCKET_VALUES.has(distanceParam ?? "")
      ? (distanceParam as TrailFiltersFormValues["distance"])
      : undefined,
  };
};

const TrailsPage = () => {
  const [form] = Form.useForm<TrailFiltersFormValues>();
  const [searchParams, setSearchParams] = useSearchParams();
  const appliedFilters = useMemo(
    () => readFiltersFromSearchParams(searchParams),
    [searchParams]
  );

  useEffect(() => {
    form.setFieldsValue(appliedFilters);
  }, [appliedFilters, form]);

  const {
    data: trails = [],
    isLoading,
    isError,
    error,
  } = useQuery<Trail[], Error>({
    queryKey: ["trails", appliedFilters],
    queryFn: () => fetchTrails(appliedFilters),
  });

  const {
    data: difficultyLevels = [],
    isError: isDifficultyLevelsError,
    error: difficultyLevelsError,
  } = useQuery<DifficultyLevel[], Error>({
    queryKey: ["difficulty-levels"],
    queryFn: fetchDifficultyLevels,
  });

  const difficultyOptions = difficultyLevels.map((difficultyLevel) => ({
    value: difficultyLevel.code,
    label: difficultyLevel.label,
  }));

  const bucketOptions = [
    { value: "short", label: "Short" },
    { value: "medium", label: "Medium" },
    { value: "long", label: "Long" },
  ];

  const handleSearch = (values: TrailFiltersFormValues) => {
    const nextSearchParams = new URLSearchParams();

    if (values.difficulty) {
      nextSearchParams.set("difficulty", values.difficulty);
    }

    if (values.duration) {
      nextSearchParams.set("duration", values.duration);
    }

    if (values.distance) {
      nextSearchParams.set("distance", values.distance);
    }

    setSearchParams(nextSearchParams);
  };

  const handleReset = () => {
    form.setFieldsValue({
      difficulty: undefined,
      duration: undefined,
      distance: undefined,
    });
    setSearchParams({});
  };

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

  if (isError) {
    return (
      <div className="page-card">
        <Alert
          title="Could not load trails"
          description={error.message}
          type="error"
          showIcon
        />
      </div>
    );
  }

  return (
    <div className="page-card">
      <Title level={2}>All Trails</Title>
      <Paragraph>
        Explore the latest hiking trails added to the app. test?
      </Paragraph>

      {isDifficultyLevelsError && (
        <Alert
          title="Could not load difficulty filters"
          description={difficultyLevelsError.message}
          type="warning"
          showIcon
          className="trails-filters-alert"
        />
      )}

      <Form
        form={form}
        layout="vertical"
        className="trails-filters-form"
        onFinish={handleSearch}
      >
        <div className="trails-filters-grid">
          <Form.Item label="Difficulty" name="difficulty">
            <Select
              placeholder="All difficulties"
              allowClear
              options={difficultyOptions}
            />
          </Form.Item>

          <Form.Item label="Duration" name="duration">
            <Select
              placeholder="All durations"
              allowClear
              options={bucketOptions}
            />
          </Form.Item>

          <Form.Item label="Distance" name="distance">
            <Select
              placeholder="All distances"
              allowClear
              options={bucketOptions}
            />
          </Form.Item>
        </div>

        <Form.Item className="trails-filters-actions">
          <Space size="middle">
            <Button
              type="primary"
              htmlType="submit"
              className="trails-search-button"
            >
              Search
            </Button>
            <Button htmlType="button" onClick={handleReset}>
              Reset
            </Button>
          </Space>
        </Form.Item>
      </Form>

      <List
        className="trails-list"
        dataSource={trails}
        locale={{ emptyText: "No trails available yet." }}
        renderItem={(trail: Trail) => (
          <List.Item className="trails-list-item">
            <TrailCard trail={trail} />
          </List.Item>
        )}
      />
    </div>
  );
};

export default TrailsPage;

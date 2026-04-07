import { useQuery } from "@tanstack/react-query";
import { Alert, Flex, List, Spin, Typography } from "antd";
import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import { fetchDifficultyLevels, fetchTrails } from "../api/trails";
import TrailCard from "../components/TrailCard";
import TrailFilters, {
  type TrailFiltersFormValues,
} from "../components/TrailFilters";
import type { DifficultyLevel, Trail } from "../types/trail";

const { Paragraph, Title } = Typography;

const FILTER_BUCKET_VALUES = new Set(["short", "medium", "long"]);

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
  const [searchParams, setSearchParams] = useSearchParams();
  const appliedFilters = useMemo(
    () => readFiltersFromSearchParams(searchParams),
    [searchParams]
  );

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

      <TrailFilters
        appliedFilters={appliedFilters}
        difficultyLevels={difficultyLevels}
        onSearch={handleSearch}
        onReset={handleReset}
      />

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

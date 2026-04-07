import { Button, Form, Select, Space } from "antd";
import { useEffect } from "react";

import type { DifficultyLevel } from "../types/trail";

export interface TrailFiltersFormValues {
  difficulty?: string;
  duration?: "short" | "medium" | "long";
  distance?: "short" | "medium" | "long";
}

interface TrailFiltersProps {
  appliedFilters: TrailFiltersFormValues;
  difficultyLevels: DifficultyLevel[];
  onSearch: (values: TrailFiltersFormValues) => void;
  onReset: () => void;
}

const bucketOptions = [
  { value: "short", label: "Short" },
  { value: "medium", label: "Medium" },
  { value: "long", label: "Long" },
];

const TrailFilters = ({
  appliedFilters,
  difficultyLevels,
  onSearch,
  onReset,
}: TrailFiltersProps) => {
  const [form] = Form.useForm<TrailFiltersFormValues>();

  useEffect(() => {
    form.setFieldsValue(appliedFilters);
  }, [appliedFilters, form]);

  const difficultyOptions = difficultyLevels.map((difficultyLevel) => ({
    value: difficultyLevel.code,
    label: difficultyLevel.label,
  }));

  const handleReset = () => {
    form.resetFields();
    onReset();
  };

  return (
    <Form
      form={form}
      layout="vertical"
      className="trails-filters-form"
      onFinish={onSearch}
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
  );
};

export default TrailFilters;

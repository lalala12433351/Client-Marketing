"use client";

import { SegmentedControl } from "@/components/ui/Tabs";
import type { TrendType } from "./BarTrend";

/** Line / Bar toggle for a trend chart's card header. */
export function ChartTypeSwitch({ value, onChange }: { value: TrendType; onChange: (type: TrendType) => void }) {
  return (
    <SegmentedControl
      label="Chart type"
      value={value}
      onChange={(id) => onChange(id as TrendType)}
      items={[
        { id: "line", label: "Line" },
        { id: "bar", label: "Bar" },
      ]}
    />
  );
}

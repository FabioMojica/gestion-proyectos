import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

// Datos de ejemplo
const mockData = [
  { date: "2025-08-01", interactions: 16 },
  { date: "2025-08-02", interactions: 25 },
  { date: "2025-08-03", interactions: 10 },
  { date: "2025-08-04", interactions: 38 },
  { date: "2025-08-05", interactions: 30 },
];

const TotalInteractionsChart = ({ project }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={mockData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Line type="monotone" dataKey="interactions" stroke="#1877F2" strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default TotalInteractionsChart;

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
  { date: "2025-08-01", posts: 5 },
  { date: "2025-08-02", posts: 8 },
  { date: "2025-08-03", posts: 3 },
  { date: "2025-08-04", posts: 7 },
  { date: "2025-08-05", posts: 6 },
];

const PostsTimelineChart = ({ project }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={mockData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Line type="monotone" dataKey="posts" stroke="#1877F2" strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default PostsTimelineChart;

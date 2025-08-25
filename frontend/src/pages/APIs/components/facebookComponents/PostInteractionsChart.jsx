import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

// Datos de ejemplo
const mockData = [
  { post: "Post 1", reactions: 10, comments: 4, shares: 2 },
  { post: "Post 2", reactions: 15, comments: 5, shares: 3 },
  { post: "Post 3", reactions: 7, comments: 2, shares: 1 },
  { post: "Post 4", reactions: 20, comments: 6, shares: 5 },
];

const PostInteractionsChart = ({ project }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={mockData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="post" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Legend />
        <Bar dataKey="reactions" fill="#1877F2" />
        <Bar dataKey="comments" fill="#42B72A" />
        <Bar dataKey="shares" fill="#F02849" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default PostInteractionsChart;

import { useState } from "react";
import {
  Tooltip,
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  Legend,
  Cell,   
} from "recharts";
import { interpolateTurbo } from "d3-scale-chromatic";
import { FormControl, Select, MenuItem, Box, Typography } from "@mui/material";

const BarChart = ({ commitArray }) => {
  const [topN, setTopN] = useState(5);

  if (!commitArray || commitArray.length === 0) {
    return (
      <Box
        sx={{
          width: "100%",
          height: 350,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Typography variant="h6" sx={{ color: "orange", textAlign: 'center' }}>
          No hay datos para mostrar
        </Typography>
      </Box>
    );
  }

  const sorted = [...commitArray].sort((a, b) => b.value - a.value);
  const visible = sorted.slice(0, topN);
  const rest = sorted.slice(topN);

  if (rest.length > 0) {
    const otherValue = rest.reduce((acc, cur) => acc + cur.value, 0);
    visible.push({ name: "Otros", value: otherValue });
  }

  const COLORS = visible.map((_, idx) => interpolateTurbo(idx / visible.length));

  return (
    <Box style={{ position: "relative", width: "100%", height: 350 }}>
      <FormControl
        size="small"
        variant="outlined"
        sx={{
          position: "absolute",
          top: 0,
          right: 0,
          zIndex: 10,
          minWidth: 70,
          backgroundColor: 'white'
        }}
      >
        <Select
          value={topN}
          onChange={(e) => setTopN(Number(e.target.value))}
          sx={{
            fontSize: "0.7rem",
            paddingY: 0.3,
            paddingX: 0.5,
          }}
        >
          <MenuItem value={1} sx={{ fontSize: "0.7rem" }}>Top 1</MenuItem>
          <MenuItem value={5} sx={{ fontSize: "0.7rem" }}>Top 5</MenuItem>
          <MenuItem value={10} sx={{ fontSize: "0.7rem" }}>Top 10</MenuItem>
          <MenuItem value={20} sx={{ fontSize: "0.7rem" }}>Top 20</MenuItem>
        </Select>
      </FormControl>

      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart data={visible} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fontSize: 10 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
          <Tooltip />
          <Bar dataKey="value">
            {visible.map((_, idx) => (
              <Cell key={idx} fill={COLORS[idx]} /> 
            ))}
          </Bar>
        </RechartsBarChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default BarChart;

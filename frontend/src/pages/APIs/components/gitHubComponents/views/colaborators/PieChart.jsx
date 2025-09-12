import { useState } from "react";
import { PieChart as RechartsPieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { interpolateTurbo } from "d3-scale-chromatic";
import { Select, MenuItem, FormControl, Box, Typography } from "@mui/material";

const PieChart = ({ commitArray }) => {
  const [topN, setTopN] = useState(5); 

  // Si no hay datos, mostrar mensaje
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
        <Typography variant="h6" sx={{ color: "orange" }}>
          No hay datos para mostrar
        </Typography>
      </Box>
    );
  }

  // ordenamos descendente
  const sorted = [...commitArray].sort((a, b) => b.value - a.value);

  // calculamos visibles y "Otros"
  const visible = sorted.slice(0, topN);
  const rest = sorted.slice(topN);

  if (rest.length > 0) {
    const otherValue = rest.reduce((acc, cur) => acc + cur.value, 0);
    visible.push({ name: "Otros", value: otherValue });
  }

  // generamos colores vivos
  const COLORS = visible.map((_, idx) => interpolateTurbo(idx / visible.length));

  return (
    <div style={{ position: "relative", width: "100%", height: 350 }}>
      {/* Filtro flotante con MUI */}
      <FormControl
        size="small"
        variant="outlined"
        sx={{
          position: "absolute",
          top: 0,
          right: 0,
          zIndex: 10,
          width: 'auto'
        }}
      >
        <Select
          value={topN}
          onChange={(e) => setTopN(Number(e.target.value))}
          sx={{
            fontSize: "0.7rem",
            paddingY: 0.3,
            paddingX: 0.5,
            backgroundColor: 'white'
          }}
        >
          <MenuItem value={1} sx={{ fontSize: "0.7rem" }}>Top 1</MenuItem>
          <MenuItem value={5} sx={{ fontSize: "0.7rem" }}>Top 5</MenuItem>
          <MenuItem value={10} sx={{ fontSize: "0.7rem" }}>Top 10</MenuItem>
          <MenuItem value={20} sx={{ fontSize: "0.7rem" }}>Top 20</MenuItem>
        </Select>
      </FormControl>

      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart>
          <Pie data={visible} dataKey="value" nameKey="name" outerRadius={80} label>
            {visible.map((_, idx) => (
              <Cell key={idx} fill={COLORS[idx]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </RechartsPieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PieChart;

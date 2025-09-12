import React from "react";
import { ResponsiveContainer, XAxis, YAxis, Tooltip, Cell, BarChart, Bar } from "recharts";
import { Box, Typography } from "@mui/material";

const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

const CommitsHeatmap = ({ commitsData }) => {
  // Si no hay datos, mostrar mensaje
  if (!commitsData || commitsData.length === 0) {
    return (
      <Box
        sx={{
          width: "100%",
          height: 400,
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

  // Generar matriz 24x7 con conteo de commits
  const data = [];
  for (let hour = 0; hour < 24; hour++) {
    const row = { hour: `${hour}:00` };
    DAYS.forEach((day, idx) => {
      row[day] = commitsData.filter(c => {
        const date = new Date(c.commit.author.date);
        return date.getDay() === idx && date.getHours() === hour;
      }).length;
    });
    data.push(row);
  }

  // Función para asignar colores según cantidad de commits
  const getColor = (value) => {
    if (value === 0) return "#eee";
    if (value < 2) return "#1976d2";
    if (value < 5) return "#4caf50";
    if (value < 10) return "#ff9800";
    return "#f44336";
  };

  // Leyenda de colores
  const legendItems = [
    { color: "#eee", label: "0 commits" },
    { color: "#1976d2", label: "1 commit" },
    { color: "#4caf50", label: "2-4 commits" },
    { color: "#ff9800", label: "5-9 commits" },
    { color: "#f44336", label: "10+ commits" },
  ];

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ width: "100%", height: 400 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <XAxis type="number" />
            <YAxis type="category" dataKey="hour" />
            {DAYS.map((day) => (
              <Bar key={day} dataKey={day} stackId="a">
                {data.map((entry, idx) => (
                  <Cell key={`cell-${idx}-${day}`} fill={getColor(entry[day])} />
                ))}
              </Bar>
            ))}
            <Tooltip />
          </BarChart>
        </ResponsiveContainer>
      </Box>

      {/* Leyenda */}
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mt: 2 }}>
        {legendItems.map((item, idx) => (
          <Box key={idx} sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Box sx={{ width: 20, height: 20, bgcolor: item.color, border: "1px solid #ccc" }} />
            <Typography variant="body2">{item.label}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default CommitsHeatmap;

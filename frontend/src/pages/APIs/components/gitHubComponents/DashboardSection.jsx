import { Box, Grid, Typography, FormControl, Select, MenuItem } from "@mui/material";
import { useState } from "react";
import DashboardCard from "./DashboardCard.jsx";

const DashboardSection = ({ title, charts, onFilterChange, timeRange, branch }) => {

  return (
    <Box sx={{ mb: 5 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          mb: 2,
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: "bold" }}>
          {title}
        </Typography>
      </Box>

      {/* Charts */}
      <Grid container spacing={2}>
        {charts.map((chart, idx) => (
          <Grid
            item
            xs={12}
            sm={chart.cols === 3 ? 12 / 3 : chart.cols === 2 ? 6 : 12}
            key={idx}
          >
            <DashboardCard title={chart.title}>
              {chart.component(timeRange)}
            </DashboardCard>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default DashboardSection;

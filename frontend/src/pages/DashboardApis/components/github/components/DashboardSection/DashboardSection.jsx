import React from "react";
import { Box, Typography } from "@mui/material";
import styles from "./DashboardSection.module.css"; 

const DashboardSection = ({ title, content, columns = 3 }) => {
  const items = Object.values(content);

  return (
    <Box className={styles.gridItemContent}>
      <Typography variant="h4" mb={2}> 
        {title}
      </Typography>
      <Box
        display="grid"
        gridTemplateColumns={`repeat(${columns}, 1fr)`}
        gap="12px"
      >
        {items.map((item, index) => (
          <Box
            key={index}
            gridColumn={`span ${item.cols}`}
            gridRow={`span ${item.rows}`}
            className={styles.gridItem}
          >
            {item.view}
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default DashboardSection;

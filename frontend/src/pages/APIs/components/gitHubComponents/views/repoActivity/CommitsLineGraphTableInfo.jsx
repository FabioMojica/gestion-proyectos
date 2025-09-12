import React, { useMemo } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { Avatar, Typography, Box } from "@mui/material";
import dayjs from "dayjs";

const CommitsLineGraphTableInfo = ({ commitsData }) => {

  const rows = useMemo(() => {
  if (!commitsData || commitsData.length === 0) return [];

  // 1️⃣ Agrupar commits por día
  const commitsByDay = {};
  commitsData.forEach(c => {
    const day = dayjs(c.commit.author.date).format("YYYY-MM-DD");
    if (!commitsByDay[day]) commitsByDay[day] = [];
    commitsByDay[day].push(c);
  });

  // 2️⃣ Ordenar los días de más reciente a más antiguo
  const sortedDays = Object.keys(commitsByDay)
    .sort((a, b) => new Date(b) - new Date(a)); // días recientes primero

  // 3️⃣ Construir las filas por día
  let tempRows = [];
  sortedDays.forEach(day => {
    // Ordenar commits por hora ascendente dentro del día
    const commitsInDay = commitsByDay[day].sort(
      (a, b) => new Date(a.commit.author.date) - new Date(b.commit.author.date)
    );

    // Asignar commitNumber reiniciado por día
    commitsInDay.forEach((commit, idx) => {
      tempRows.push({
        id: commit.sha,
        author: commit.author?.login || "Desconocido",
        email: commit.commit?.author?.email || "-",
        avatar: commit.author?.avatar_url,
        message: commit.commit?.message,
        timeOnly: dayjs(commit.commit.author.date).format("HH:mm:ss"),
        fullDate: dayjs(commit.commit.author.date),
        groupDate: dayjs(commit.commit.author.date).format("DD/MM/YYYY"),
        commitNumber: idx + 1,
      });
    });
  });

  return tempRows;
}, [commitsData]);


  // 🟢 Colores alternos por día
  const groupColors = {};
  let colorToggle = 0;
  rows.forEach(row => {
    if (!groupColors[row.groupDate]) {
      groupColors[row.groupDate] = colorToggle % 2 === 0 ? "#ffffff" : "#d3d3d3";
      colorToggle += 1;
    }
  });

  // 🟢 Columnas de la tabla
  const columns = [
    { field: "groupDate", headerName: "Fecha", flex: 1, sortable: false },
    {
      field: "author",
      headerName: "Autor",
      flex: 1.5,
      sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", height: "100%" }}>
          <Avatar
            src={params.row.avatar}
            alt={params.value}
            sx={{ width: 32, height: 32, mr: 1 }}
          />
          <Typography sx={{ display: "flex", alignItems: "center" }}>
            {params.value}
          </Typography>
        </Box>
      ),
    },
    { field: "email", headerName: "Email", flex: 1.5, sortable: false },
    { field: "timeOnly", headerName: "Hora", flex: 1, sortable: false },
    { field: "commitNumber", headerName: "# Commit", flex: 1, sortable: false },
    { field: "message", headerName: "Mensaje", flex: 3, sortable: false },
  ];

  return (
    <Box sx={{ width: "100%" }}>
      {rows.length === 0 ? (
        <Box
          sx={{
            width: "100%",
            height: 100,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Typography variant="h6" sx={{ color: "orange", fontWeight: "bold" }}>
             No hay datos para mostrar
          </Typography>
        </Box>
      ) : (
        <DataGrid
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          initialState={{
            pagination: { paginationModel: { pageSize: 25, page: 0 } },
          }}
          pageSize={10}
          rowsPerPageOptions={[10, 20, 50]}
          pagination
          rowHeight="auto"
          disableColumnMenu
          disableRowSelectionOnClick
          getRowClassName={(params) =>
            groupColors[params.row.groupDate] === "#ffffff"
              ? "group-white"
              : "group-gray"
          }
          sx={{
            "& .MuiDataGrid-cell": {
              borderBottom: "1px solid #e0e0e0",
              outline: "none",
              backgroundColor: "inherit",
            },
            "& .group-white .MuiDataGrid-cell": {
              backgroundColor: "#ffffff !important",
            },
            "& .group-gray .MuiDataGrid-cell": {
              backgroundColor: "#d6d6d6 !important",
            },
          }}
        />
      )}
    </Box>
  );
};

export default CommitsLineGraphTableInfo;

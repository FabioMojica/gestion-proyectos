import { Box, Card, CardContent, Typography, Avatar, IconButton, CardHeader } from "@mui/material";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Line } from "recharts";
import { Select, MenuItem } from "@mui/material";
import * as d3 from "d3-scale";
import { interpolateTurbo } from "d3-scale-chromatic";
import Plot from "react-plotly.js";
import Plotly from "plotly.js-dist-min";
import { Fullscreen } from "@mui/icons-material";
import ViewModal from "../../../../../../components/ViewModal";
import { useState, useMemo } from "react";
import { motion } from "framer-motion"; 
import dayjs from "dayjs";

export const PieChartContent = ({ dataWithTotal, colorScale, outerRadius = 80, height = 450 }) => {
  const [topN, setTopN] = useState(5);

  const filteredData = useMemo(() => {
    if (!dataWithTotal || dataWithTotal.length === 0) return [];

    const sorted = dataWithTotal
      .map(d => ({ ...d }))
      .sort((a, b) => b.value - a.value);

    const top = sorted.slice(0, topN);

    const othersValue = sorted.slice(topN).reduce((sum, item) => sum + item.value, 0);

    const totalCommits = dataWithTotal.reduce((sum, i) => sum + i.value, 0);


    if (othersValue > 0) {
      top.push({ name: "Otros", value: othersValue, totalCommits });
    } else {

      top.forEach(d => d.totalCommits = totalCommits);
    }

    return top;
  }, [dataWithTotal, topN]);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      const percent = ((data.value / payload[0].payload.totalCommits) * 100).toFixed(0);
      return (
        <div
          style={{
            background: "#fff",
            border: "1px solid #ccc",
            padding: "6px 10px",
            borderRadius: 4,
            fontSize: 12,
            textAlign: "center",
            boxShadow: "0 2px 5px rgba(0,0,0,0.2)"
          }}
        >
          <div><strong>{data.name}</strong></div>
          <div>{`${data.value} commits - ${percent}%`}</div>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ position: "relative", width: "100%", height }}>
      {/* Picker arriba a la derecha */}
      <Select
        value={topN}
        onChange={(e) => setTopN(e.target.value)}
        size="small"
        style={{ position: "absolute", top: 10, right: 10, zIndex: 10 }}
      >
        <MenuItem value={1}>Top 1</MenuItem>
        <MenuItem value={5}>Top 5</MenuItem>
        <MenuItem value={10}>Top 10</MenuItem>
      </Select>

      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={filteredData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={outerRadius}
            isAnimationActive={false}
            labelLine={true}
            label={({ name, value, percent }) => `${name} - commits: ${value}`}
            onClick={() => { }}
            onMouseEnter={() => { }}
          >
            {filteredData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colorScale(index)} />
            ))}
          </Pie>
          <Tooltip content={CustomTooltip} />
          <Legend
            verticalAlign="bottom"
            height={36}
            layout="horizontal"
            formatter={(value, entry) => {
              const percent = ((entry.payload.value / entry.payload.totalCommits) * 100).toFixed(0);
              return `${value} - ${percent}%`;
            }}
          />

        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export const TopCollaboratorsPieChart = ({ topCollaborators }) => {
  const [viewModal, setViewModal] = useState(false);

  if (!topCollaborators || topCollaborators.length === 0)
    return <Card sx={{ width: '100%', height: '400px' }}>No hay datos para mostrar</Card>;

  const data = topCollaborators.map(c => ({ name: c.name, value: c.commits }));
  const totalCommits = data.reduce((sum, c) => sum + c.value, 0);
  const dataWithTotal = data.map(d => ({ ...d, totalCommits }));

  const colorScale = d3.scaleSequential(interpolateTurbo).domain([0, data.length - 1]);

  const title = "Top colaboradores por commits";

  return (
    <Card sx={{ width: "100%", overflow: 'auto' }}>
      <CardHeader
        title={title}
        action={
          <IconButton onClick={() => setViewModal(true)}>
            <Fullscreen />
          </IconButton>
        }
      />

      <CardContent>
        <Box sx={{ cursor: 'grab', width: '100%', height: 400 }}>
          <PieChartContent
            dataWithTotal={dataWithTotal}
            colorScale={colorScale}
            outerRadius={100}
            height={400}
          />
        </Box>
      </CardContent>

      <ViewModal open={viewModal} onClose={() => setViewModal(false)} title={title}>
        <PieChartContent
          dataWithTotal={dataWithTotal}
          colorScale={colorScale}
          outerRadius={150}
          height="100%"
        />
      </ViewModal>
    </Card>
  );
};

export const TopContributorsOfThePeriod = ({ topContributors }) => {
  const contributors = topContributors || [];

  if (contributors.length === 0) return <Typography>No hay colaboradores para mostrar</Typography>;

  const title = `Top ${contributors.length} Colaborador${contributors.length > 1 ? 'es' : ''} del período`;

  const positions = useMemo(() => {
    const baseSize = 80;
    const scale = [1.2, 1.0, 1];
    return contributors.map((_, idx) => ({
      size: baseSize * (scale[idx] || 1),
      zIndex: 10 - idx,
    }));
  }, [contributors]);

  const colors = ["#FFD700", "#C0C0C0", "#CD7F32"]; 

  return (
    <Card sx={{ boxShadow: 3, height: '400px' }}>
      <Typography variant="h6" align="center" gutterBottom>
        {title}
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexDirection: 'column',
          mt: 2,
          justifyItems: "center",
        }}
      >
        {contributors.map((contributor, idx) => (
          <motion.div
            key={contributor.name}
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: idx * 0.2, type: "spring", stiffness: 100 }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                margin: 0.5
              }}
            >
              <Avatar
                src={contributor.avatarUrl || ""}
                alt={contributor.name || "?"}
                sx={{
                  width: positions[idx].size,
                  height: positions[idx].size,
                  border: `4px solid ${colors[idx] || "#aaa"}`,
                  bgcolor: colors[idx] ? `${colors[idx]}33` : "#ddd",
                  fontSize: 15,
                }}
              >
                {!contributor.avatarUrl && (contributor.name?.[0] || "?")}
              </Avatar>

              <Typography variant="subtitle1" fontWeight="bold" textAlign="center">
                {contributor.name}
              </Typography>
              <Typography variant="body2" color="textSecondary" textAlign="center">
                {contributor.commits} commits
              </Typography>
            </Box>
          </motion.div>
        ))}
      </Box>
    </Card>
  );
};


export const TopCollaboratorsBarChart = ({ topCollaborators }) => {
  if (!topCollaborators || topCollaborators.length === 0) return <div>No hay datos</div>;

  const sorted = [...topCollaborators].sort((a, b) => b.commits - a.commits);

  const data = [
    {
      type: "bar",
      x: sorted.map(c => c.name),
      y: sorted.map(c => c.commits),
      text: sorted.map(c => c.commits),
      textposition: "auto",
      marker: { color: "rgba(99, 110, 250, 0.7)" }
    }
  ];

  const layout = {
    title: "Ranking de colaboradores por commits",
    xaxis: { title: "Colaboradores" },
    yaxis: { title: "Número de commits" },
    height: 400
  };

  return (
    <Plot
      data={data}
      layout={layout}
      style={{ width: "100%", height: "100%" }}
      config={{ responsive: true }}
      useResizeHandler={true}
    />
  );
};

const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload || payload.length === 0) return null;
    const commit = payload[0].payload;
    const commitDate = dayjs(commit.date).format("DD/MM/YYYY HH:mm:ss");

    return (
        <div style={{
            backgroundColor: "white",
            border: "1px solid #ccc",
            borderRadius: "8px",
            padding: "10px",
            maxWidth: "300px",
            fontSize: "14px"
        }}>
            <div style={{ display: "flex", alignItems: "center", marginBottom: 6 }}>
                <img
                    src={commit.author?.avatar_url}
                    alt={commit.author?.login}
                    style={{ width: 40, height: 40, borderRadius: "50%", marginRight: 8 }}
                />
                <div>
                    <div style={{ fontWeight: "bold" }}>{commit.author?.login}</div>
                    <div style={{ fontSize: "12px", color: "#555" }}>{commit.commit?.author?.email}</div>
                </div>
            </div>
            <div><strong>Fecha:</strong> {commitDate}</div>
            <div><strong>Número de commit en el día:</strong> {commit.y}</div>
            <div style={{ marginTop: 6 }}>
                <strong>Mensaje:</strong> {commit.message}
            </div>
        </div>
    );
};

const CommitsLineGraph = ({ commitsData }) => {
    if (!commitsData || commitsData.length === 0) {
        return (
            <Card style={{
                width: "100%",
                height: 400,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
            }}>
                <Typography variant="h6" style={{ color: "orange", fontWeight: "bold" }}>
                    No hay datos para mostrar
                </Typography>
            </Card>
        );
    }

    const pxPerDay = 120;

    const { chartData, xTicks } = useMemo(() => {
        const uniqueDays = Array.from(
            new Set(commitsData.map(c => dayjs(c.commit.author.date).format("YYYY-MM-DD")))
        ).sort();

        const dayIndexMap = {};
        uniqueDays.forEach((day, idx) => (dayIndexMap[day] = idx));

        const commitsByDay = {};
        commitsData.forEach(c => {
            const day = dayjs(c.commit.author.date).format("YYYY-MM-DD");
            if (!commitsByDay[day]) commitsByDay[day] = [];
            commitsByDay[day].push(c);
        });

        const data = [];
        uniqueDays.forEach(day => {
            const commitsInDay = (commitsByDay[day] || []).sort(
                (a, b) => new Date(a.commit.author.date) - new Date(b.commit.author.date)
            );

            commitsInDay.forEach((commit, idx) => {
                const commitDate = dayjs(commit.commit.author.date);
                const secondsSinceMidnight =
                    commitDate.hour() * 3600 + commitDate.minute() * 60 + commitDate.second();
                const x = dayIndexMap[day] + secondsSinceMidnight / 86400;

                data.push({
                    x,
                    y: idx + 1,
                    sha: commit.sha,
                    message: commit.commit.message,
                    date: commit.commit.author.date,
                    day,
                    author: commit.author,
                    commit
                });
            });
        });

        return { chartData: data, xTicks: uniqueDays };
    }, [commitsData]);

    const maxY = Math.max(...chartData.map(d => d.y), 6);

    return (
        <div style={{ width: "100%", height: 400, overflowX: "auto" }}>
            <ResponsiveContainer width={Math.max(xTicks.length * pxPerDay, 800)} height={400}>
                <LineChart data={chartData} margin={{ top: 20, right: 30, bottom: 80, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                        type="number"
                        dataKey="x"
                        ticks={xTicks.map((_, idx) => idx)}
                        tickFormatter={(val) => xTicks[Math.floor(val)] ? dayjs(xTicks[Math.floor(val)]).format("DD/MM/YY") : ""}
                        angle={-45}
                        textAnchor="end"
                        domain={[0, xTicks.length]}
                    />
                    <YAxis domain={[1, maxY]} allowDecimals={false} tickCount={maxY}
                        label={{
                            value: "Número de commit en el día",
                            angle: -90,
                            position: "Left",
                            style: { fontWeight: "bold", fill: "black" }
                        }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                        type="monotone"
                        dataKey="y"
                        stroke="#1976d2"
                        dot={{ r: 4, cursor: "pointer" }}
                        activeDot={{ r: 6, cursor: "pointer" }}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
            <div style={{
                textAlign: "center",
                fontWeight: "bold",
                marginTop: 8,
                background: "#fff",
                position: "sticky",
                bottom: 0,
                left: 0
            }}>
                Fecha del commit
            </div>
        </div>
    );
};

export default CommitsLineGraph;
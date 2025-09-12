import React, { useMemo } from "react";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
} from "recharts";
import dayjs from "dayjs";
import { Typography } from "@mui/material";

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
    // Si no hay datos, mostramos mensaje centrado
    if (!commitsData || commitsData.length === 0) {
        return (
            <div style={{
                width: "100%",
                height: 400,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
            }}>
                <Typography variant="h6" style={{ color: "orange", fontWeight: "bold" }}>
                    No hay datos para mostrar
                </Typography>
            </div>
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

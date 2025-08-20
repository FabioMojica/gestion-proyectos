import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
} from "chart.js";

ChartJS.register(Title, Tooltip, Legend, LineElement, CategoryScale, LinearScale, PointElement);

export function Chart({ type, data, options }) {
  if (type === "line") {
    return <Line data={data} options={options} />;
  }
  return null; // más tipos se pueden agregar si quieres
}

import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

export default function ContestChart({ history }) {
  if (!history || history.length === 0) {
    return <p className="empty-state">No rated contests attended yet.</p>;
  }

  const sorted = [...history].sort((a, b) => new Date(a.date) - new Date(b.date));

  const data = {
    labels: sorted.map((c) => c.title.replace("Biweekly Contest", "BW").replace("Weekly Contest", "W")),
    datasets: [
      {
        label: "Rating",
        data: sorted.map((c) => c.rating),
        borderColor: "#3ecab0",
        backgroundColor: "rgba(62, 202, 176, 0.15)",
        fill: true,
        tension: 0.3,
        pointRadius: 3,
        pointBackgroundColor: "#3ecab0",
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => `Rating: ${Math.round(ctx.parsed.y)}`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: "#9195a8", maxRotation: 45, minRotation: 45, font: { size: 10 } },
        grid: { color: "rgba(255,255,255,0.05)" },
      },
      y: {
        ticks: { color: "#9195a8" },
        grid: { color: "rgba(255,255,255,0.05)" },
      },
    },
  };

  return <Line data={data} options={options} />;
}

import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

export default function TopicChart({ tagStats }) {
  if (!tagStats || tagStats.length === 0) {
    return <p className="empty-state">No topic data yet.</p>;
  }

  const top = [...tagStats].sort((a, b) => b.problemsSolved - a.problemsSolved).slice(0, 12);

  const data = {
    labels: top.map((t) => t.tagName),
    datasets: [
      {
        label: "Problems solved",
        data: top.map((t) => t.problemsSolved),
        backgroundColor: "#3ecab0",
        borderRadius: 4,
      },
    ],
  };

  const options = {
    indexAxis: "y",
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: "#9195a8" }, grid: { color: "rgba(255,255,255,0.05)" } },
      y: { ticks: { color: "#9195a8", font: { size: 11 } }, grid: { display: false } },
    },
  };

  return <Bar data={data} options={options} />;
}

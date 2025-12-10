import { usarCompras } from '../context/ContextoCompras';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function AnalisisGastos() {
  const { carrito } = usarCompras();

  if (carrito.length === 0) return null;

  // Agrupar gastos por categoría
  const gastosPorCategoria = carrito.reduce((acc, item) => {
    const cat = item.categoria || 'Otros';
    const totalItem = parseFloat(item.precio); 
    
    if (!acc[cat]) acc[cat] = 0;
    acc[cat] += totalItem;
    return acc;
  }, {});

  const etiquetas = Object.keys(gastosPorCategoria);
  const valoresDatos = Object.values(gastosPorCategoria);

  // Colores profesionales
  const coloresFondo = [
    '#4F46E5', '#10B981', '#F59E0B', '#EF4444', 
    '#8B5CF6', '#EC4899', '#06B6D4', '#6366F1'
  ];

  const datos = {
    labels: etiquetas,
    datasets: [
      {
        data: valoresDatos,
        backgroundColor: coloresFondo,
        borderColor: 'var(--bg-card)', 
        borderWidth: 2,
      },
    ],
  };

  const opciones = {
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: 'var(--text-secondary)',
          font: { family: 'Inter', size: 11 }
        }
      }
    },
    maintainAspectRatio: false
  };

  return (
    <div className="card">
      <h3 style={{ marginBottom: '1rem' }}>📊 Análisis de Gastos</h3>
      <div style={{ height: '200px', position: 'relative' }}>
        <Doughnut data={datos} options={opciones} />
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import { usarCompras } from '../context/ContextoCompras';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function ComparativaMensual() {
  const { historialCompras } = usarCompras();

  const datosComparativa = useMemo(() => {
     const ahora = new Date();
     const mesActual = ahora.getMonth();
     const anioActual = ahora.getFullYear();
     
     const mesAnterior = mesActual === 0 ? 11 : mesActual - 1;
     const anioAnterior = mesActual === 0 ? anioActual - 1 : anioActual;

     let totalActual = 0;
     let totalAnterior = 0;

     historialCompras.forEach(compra => {
         if (!compra.fecha) return;
         const fecha = new Date(compra.fecha);
         
         if (fecha.getMonth() === mesActual && fecha.getFullYear() === anioActual) {
             totalActual += parseFloat(compra.total || 0);
         } else if (fecha.getMonth() === mesAnterior && fecha.getFullYear() === anioAnterior) {
             totalAnterior += parseFloat(compra.total || 0);
         }
     });

     return { totalActual, totalAnterior };
  }, [historialCompras]);

  const { totalActual, totalAnterior } = datosComparativa;

  // Feedback Gamificación
  let mensaje = "";
  let colorMensaje = "";
  
  if (totalAnterior === 0) {
      mensaje = "¡Empezando el historial! Compara el próximo mes.";
      colorMensaje = "var(--text-secondary)";
  } else if (totalActual < totalAnterior) {
      const ahorro = totalAnterior - totalActual;
      const porc = ((ahorro / totalAnterior) * 100).toFixed(0);
      mensaje = `¡Bien! Has ahorrado un ${porc}% vs el mes pasado 📉`;
      colorMensaje = "#10B981"; // Verde
  } else {
      const extra = totalActual - totalAnterior;
      const porc = ((extra / totalAnterior) * 100).toFixed(0);
      mensaje = `Atención: Has gastado un ${porc}% más este mes 📈`;
      colorMensaje = "#EF4444"; // Rojo
  }

  const data = {
    labels: ['Mes Pasado', 'Este Mes'],
    datasets: [
      {
        label: 'Gasto Total ($)',
        data: [totalAnterior, totalActual],
        backgroundColor: [
            'rgba(156, 163, 175, 0.5)', // Gris para pasado
            totalActual < totalAnterior ? 'rgba(16, 185, 129, 0.6)' : 'rgba(239, 68, 68, 0.6)', // Verde o Rojo para actual
        ],
        borderColor: [
            'rgba(156, 163, 175, 1)',
            totalActual < totalAnterior ? '#10B981' : '#EF4444',
        ],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
    },
    scales: {
        y: {
            beginAtZero: true,
            ticks: { color: 'var(--text-muted)' },
            grid: { color: 'var(--border-light)' }
        },
        x: {
            ticks: { color: 'var(--text-main)' },
            grid: { display: false }
        }
    }
  };

  return (
    <div className="card" style={{ marginBottom: '1.5rem' }}>
      <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem' }}>🏆 Consumo Inteligente</h3>
      
      <div style={{ height: '180px' }}>
         <Bar options={options} data={data} />
      </div>

      <div style={{ 
          marginTop: '1rem', 
          padding: '0.75rem', 
          backgroundColor: 'var(--bg-body)', 
          borderRadius: '0.5rem',
          textAlign: 'center',
          borderLeft: `4px solid ${colorMensaje}`
      }}>
          <strong style={{ color: colorMensaje, fontSize: '0.95rem' }}>{mensaje}</strong>
      </div>
    </div>
  );
}

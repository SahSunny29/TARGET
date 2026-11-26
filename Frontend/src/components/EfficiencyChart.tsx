import React, { useRef, useEffect, useState, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  type ChartData,
  type ChartOptions
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { motion } from 'framer-motion';

// Register Chart.js modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface EfficiencyChartProps {
  className?: string;
  isInView?: boolean;
}

export const EfficiencyChart: React.FC<EfficiencyChartProps> = ({ className, isInView = true }) => {
  const chartRef = useRef<ChartJS<'line'>>(null);
  const [animationKey, setAnimationKey] = useState(0);

  // Whenever the chart enters view, increment animation key to trigger fresh animation
  useEffect(() => {
    if (isInView) {
      setAnimationKey(prev => prev + 1);
    }
  }, [isInView]);

  const [chartData, setChartData] = useState<ChartData<'line'>>({
    labels: ['18 Sep', '19 Sep', '20 Sep', '21 Sep', '22 Sep', '23 Sep', '24 Sep', '25 Sep (Today)'],
    datasets: []
  });

  // Dynamically build gradient based on actual rendered canvas dimensions
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    const ctx = chart.ctx;
    const chartArea = chart.chartArea;
    const top = chartArea ? chartArea.top : 0;
    const bottom = chartArea ? chartArea.bottom : 300;

    const gradient = ctx.createLinearGradient(0, top, 0, Math.max(bottom, 200));
    gradient.addColorStop(0, 'rgba(216, 97, 38, 0.28)');
    gradient.addColorStop(0.65, 'rgba(216, 97, 38, 0.08)');
    gradient.addColorStop(1, 'rgba(216, 97, 38, 0.00)');

    setChartData({
      labels: ['18 Sep', '19 Sep', '20 Sep', '21 Sep', '22 Sep', '23 Sep', '24 Sep', '25 Sep (Today)'],
      datasets: [
        {
          label: 'Daily Processed Garbage (MT)',
          data: [290, 310, 330, 345, 335, 352, 348, 342],
          borderColor: '#D86126',
          borderWidth: 3.5,
          backgroundColor: gradient,
          fill: true,
          tension: 0.38,
          pointBackgroundColor: [
            '#FFFFFF',
            '#FFFFFF',
            '#FFFFFF',
            '#FFFFFF',
            '#FFFFFF',
            '#FFFFFF',
            '#FFFFFF',
            '#A03C00'
          ],
          pointBorderColor: [
            '#D86126',
            '#D86126',
            '#D86126',
            '#D86126',
            '#D86126',
            '#D86126',
            '#D86126',
            '#FFFFFF'
          ],
          pointBorderWidth: 3,
          pointRadius: [5, 5, 5, 5, 5, 5, 5, 8],
          pointHoverRadius: [8, 8, 8, 8, 8, 8, 8, 11],
          pointHoverBackgroundColor: '#A03C00',
          pointHoverBorderColor: '#FFFFFF',
          pointHoverBorderWidth: 3,
          order: 1
        },
        {
          label: 'Processing Capacity (350 MT)',
          data: [350, 350, 350, 350, 350, 350, 350, 350],
          borderColor: '#805200',
          borderWidth: 2,
          borderDash: [6, 6],
          backgroundColor: 'transparent',
          fill: false,
          pointRadius: 0,
          pointHoverRadius: 0,
          order: 2
        }
      ]
    });
  }, [animationKey]);

  const options: ChartOptions<'line'> = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1200,
      easing: 'easeOutQuart'
    },
    interaction: {
      mode: 'index',
      intersect: false
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        enabled: true,
        backgroundColor: '#FFFFFF',
        titleColor: '#212429',
        bodyColor: '#57423A',
        borderColor: '#DFC0B4',
        borderWidth: 1.5,
        padding: 12,
        boxPadding: 6,
        usePointStyle: true,
        cornerRadius: 8,
        titleFont: {
          family: "'Source Serif 4', serif",
          weight: 'bold',
          size: 13
        },
        bodyFont: {
          family: "'Public Sans', sans-serif",
          weight: 'normal',
          size: 12
        },
        callbacks: {
          title: (items) => {
            if (!items.length) return '';
            return `Processing Cycle: ${items[0].label}`;
          },
          label: (context) => {
            const val = context.parsed.y ?? 0;
            if (context.dataset.label === 'Processing Capacity (350 MT)') {
              return `Rated Facility Capacity: 350 MT`;
            }
            const ratedCapacity = 350;
            const ratio = ((val / ratedCapacity) * 100).toFixed(1);
            return `Daily Processed: ${val} MT (${ratio}% Capacity Utilization)`;
          },
          afterBody: (items) => {
            const item = items[0];
            if (item && item.label.includes('Today')) {
              return '\nStatus: Real-Time Telemetry Stream Verified';
            }
            return '';
          }
        }
      }
    },
    layout: {
      padding: {
        top: 20,
        bottom: 8,
        left: 10,
        right: 15
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        border: {
          color: 'rgba(139, 114, 103, 0.25)'
        },
        ticks: {
          color: '#57423A',
          font: {
            family: "'Public Sans', sans-serif",
            weight: 600,
            size: 11
          },
          padding: 10
        }
      },
      y: {
        min: 250,
        max: 375,
        grid: {
          color: 'rgba(230, 228, 220, 0.85)'
        },
        border: {
          dash: [4, 4],
          color: 'rgba(139, 114, 103, 0.2)'
        },
        ticks: {
          stepSize: 25,
          callback: (value) => `${value} MT`,
          color: '#8B7268',
          font: {
            family: "'Public Sans', sans-serif",
            size: 11
          },
          padding: 12
        }
      }
    }
  }), []);

  return (
    <div className={`w-full h-full min-h-[340px] relative overflow-hidden flex flex-col ${className || ''}`}>
      {/* Framer Motion Persistent Entrance Draw Container */}
      <motion.div
        key={`draw-wrapper-${animationKey}`}
        initial={{ clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.4 }}
        animate={
          isInView
            ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
            : { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.4 }
        }
        transition={{
          duration: 1.3,
          ease: [0.22, 1, 0.36, 1]
        }}
        className="w-full h-full relative"
      >
        <Line 
          key={`chart-instance-${animationKey}`}
          ref={chartRef} 
          data={chartData} 
          options={options} 
        />
        
        {/* Active Draw Tracer Beam along leading edge */}
        {isInView && (
          <motion.div
            initial={{ left: '0%', opacity: 1 }}
            animate={{ left: '100%', opacity: 0 }}
            transition={{
              duration: 1.3,
              ease: [0.22, 1, 0.36, 1]
            }}
            className="absolute top-0 bottom-8 w-[2px] bg-gradient-to-b from-transparent via-[#D86126] to-transparent pointer-events-none shadow-[0_0_12px_#D86126]"
          />
        )}
      </motion.div>
    </div>
  );
};

export default EfficiencyChart;

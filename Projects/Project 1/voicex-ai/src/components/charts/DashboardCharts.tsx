import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ASR_PERFORMANCE_TREND,
  DAILY_INTERACTION_DATA,
  INTENT_DISTRIBUTION_DATA,
  LANGUAGE_USAGE_DATA,
} from '../../data/mockDashboard';
import { Badge } from '../common/Badge';
import { Card, CardHeader } from '../common/Card';

const LIGHT_BLUE_PALETTE = [
  '#1e3a8a',
  '#2563eb',
  '#3b82f6',
  '#60a5fa',
  '#93c5fd',
  '#bfdbfe',
];

export function DashboardCharts() {
  const [chartView, setChartView] = useState<'all' | 'completed'>('all');

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Daily Voice Interactions & Task Completion */}
      <Card>
        <CardHeader
          title="Daily Voice Interactions & Task Completion"
          subtitle="Simulated 7-day volume and task completion count"
          action={
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setChartView('all')}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  chartView === 'all'
                    ? 'bg-white text-blue-900 shadow-2xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Combined
              </button>
              <button
                type="button"
                onClick={() => setChartView('completed')}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  chartView === 'completed'
                    ? 'bg-white text-blue-900 shadow-2xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Completed Only
              </button>
            </div>
          }
        />
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={DAILY_INTERACTION_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '0.5rem',
                  fontSize: '12px',
                }}
              />
              {chartView === 'all' && (
                <Area
                  type="monotone"
                  dataKey="interactions"
                  name="Total Interactions (Demo)"
                  stroke="#1e3a8a"
                  fill="#dbeafe"
                  strokeWidth={2}
                />
              )}
              <Area
                type="monotone"
                dataKey="completed"
                name="Completed Tasks (Demo)"
                stroke="#2563eb"
                fill="#eff6ff"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Language Usage Distribution */}
      <Card>
        <CardHeader
          title="Language Usage Distribution"
          subtitle="Share across supported enterprise language modes (Demo)"
          action={<Badge variant="neutral">Simulated</Badge>}
        />
        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={LANGUAGE_USAGE_DATA}
                  dataKey="share"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={2}
                >
                  {LANGUAGE_USAGE_DATA.map((entry, idx) => (
                    <Cell
                      key={entry.code}
                      fill={LIGHT_BLUE_PALETTE[idx % LIGHT_BLUE_PALETTE.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Usage Share']}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2">
            {LANGUAGE_USAGE_DATA.map((item, idx) => (
              <div
                key={item.code}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-xs"
                    style={{
                      backgroundColor:
                        LIGHT_BLUE_PALETTE[idx % LIGHT_BLUE_PALETTE.length],
                    }}
                  />
                  <span className="text-slate-700 dark:text-slate-300">
                    {item.name}
                  </span>
                </div>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {item.share}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Intent Classification Distribution */}
      <Card>
        <CardHeader
          title="Intent Classification Distribution"
          subtitle="Top recognized enterprise command intents (Demo)"
          action={<Badge variant="neutral">Simulated</Badge>}
        />
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={INTENT_DISTRIBUTION_DATA}
              layout="vertical"
              margin={{ left: 20, right: 16 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="intent"
                width={130}
                tick={{ fontSize: 11, fill: '#475569' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '0.5rem',
                  fontSize: '12px',
                }}
              />
              <Bar
                dataKey="count"
                name="Requests (Demo)"
                fill="#2563eb"
                radius={[0, 6, 6, 0]}
                barSize={18}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Speech Recognition Performance */}
      <Card>
        <CardHeader
          title="Speech Recognition Performance Trend"
          subtitle="Simulated benchmark trajectory (not live model evaluation)"
          action={<Badge variant="warning">Benchmark Mock</Badge>}
        />
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={ASR_PERFORMANCE_TREND}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis domain={[82, 100]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(value) => [`${value}%`, '']}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '0.5rem',
                  fontSize: '12px',
                }}
              />
              <Line
                type="monotone"
                dataKey="english"
                name="English (%)"
                stroke="#1e3a8a"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="hindi"
                name="Hindi (%)"
                stroke="#2563eb"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="gujarati"
                name="Gujarati (%)"
                stroke="#60a5fa"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="codeSwitch"
                name="Code-Switch (%)"
                stroke="#0f766e"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

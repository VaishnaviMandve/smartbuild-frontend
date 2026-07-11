import {
  IconTrendingUp,
  IconCoinRupee,
  IconChecklist,
  IconRadar,
  IconAlertTriangle,
} from '@tabler/icons-react'

export default function MetricBand({ stats }) {
  const {
    totalProjects = 0,
    completedTasks = 0,
    budgetUsedPercent = 0,
    highRiskCount = 0,
    projectsAddedThisMonth = 0,
    tasksThisWeek = 0,
    anomalyCount = 0,
  } = stats || {}

  const metrics = [
    {
      name: 'Total projects',
      value: totalProjects,
      icon: IconTrendingUp,
      iconColor: '#34d399',
      deltaText: `↑ ${projectsAddedThisMonth} added this month`,
      deltaColor: '#34d399',
    },
    {
      name: 'Tasks completed',
      value: completedTasks,
      icon: IconChecklist,
      iconColor: '#38bdf8',
      deltaText: `↑ ${tasksThisWeek} this week`,
      deltaColor: '#34d399',
    },
    {
      name: 'Budget utilized',
      value: `${budgetUsedPercent}%`,
      icon: IconCoinRupee,
      iconColor: '#fbbf24',
      deltaText: anomalyCount > 0
        ? `${anomalyCount} anomalies flagged`
        : 'On track',
      deltaColor: anomalyCount > 0 ? '#fbbf24' : '#34d399',
      deltaIcon: anomalyCount > 0 ? IconAlertTriangle : null,
    },
    {
      name: 'High risk phases',
      value: highRiskCount,
      icon: IconRadar,
      iconColor: '#fb7185',
      valueColor: highRiskCount > 0 ? '#fb7185' : '#eef1f8',
      deltaText: highRiskCount > 0 ? 'Needs attention' : 'All clear',
      deltaColor: highRiskCount > 0 ? '#fb7185' : '#34d399',
    },
  ]

  return (
    <div
      className="grid grid-cols-4 gap-px border border-white/[0.05] rounded-[14px] overflow-hidden mb-4"
      style={{ background: 'rgba(255,255,255,0.05)' }}
    >
      {metrics.map((m, i) => {
        const Icon = m.icon
        const DeltaIcon = m.deltaIcon
        return (
          <div key={i} className="bg-[#0a0e1a] p-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] text-[#3a4358]">{m.name}</span>
              <Icon size={13} style={{ color: m.iconColor }} stroke={1.75} />
            </div>
            <div
              className="text-[25px] font-medium tracking-tight tabular-nums"
              style={{ color: m.valueColor || '#eef1f8' }}
            >
              {m.value}
            </div>
            <div
              className="text-[10.5px] mt-1.5 flex items-center gap-1"
              style={{ color: m.deltaColor }}
            >
              {DeltaIcon && <DeltaIcon size={11} stroke={2} />}
              {m.deltaText}
            </div>
          </div>
        )
      })}
    </div>
  )
}
"use client";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
}

export default function StatCard({ title, value, icon, color, subtitle }: StatCardProps) {
  return (
    <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-sm p-5 flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{title}</p>
        <p className="text-3xl font-bold text-zinc-900 dark:text-white mt-1">{value}</p>
        {subtitle && (
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">{subtitle}</p>
        )}
      </div>
      <div className={`p-3 rounded-xl ${color}`}>{icon}</div>
    </div>
  );
}

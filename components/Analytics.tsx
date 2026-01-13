
import React, { useState, useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { Card } from './ui/Card';
import { Expense } from '../types';

interface AnalyticsProps {
  expenses: Expense[];
  currentDate: Date;
}

const COLORS = ['#8B78FF', '#FFB703', '#4CAF50', '#F44336', '#B9A9FF', '#1F2933'];

export const Analytics: React.FC<AnalyticsProps> = ({ expenses, currentDate }) => {
  const [view, setView] = useState<'Week' | 'Month' | 'Year'>('Month');

  // Filter expenses based on view
  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
        const d = new Date(e.date);
        const currentYear = currentDate.getFullYear();
        
        if (view === 'Year') {
            return d.getFullYear() === currentYear;
        } else if (view === 'Month') {
             return d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentYear;
        } else {
             // Week logic: Get start/end of week for currentDate
             // Assuming week starts Monday
             const startOfWeek = new Date(currentDate);
             const day = startOfWeek.getDay(); // 0 (Sun) - 6 (Sat)
             const distanceToMonday = day === 0 ? 6 : day - 1;
             
             startOfWeek.setDate(currentDate.getDate() - distanceToMonday);
             startOfWeek.setHours(0,0,0,0);
             
             const endOfWeek = new Date(startOfWeek);
             endOfWeek.setDate(startOfWeek.getDate() + 6);
             endOfWeek.setHours(23,59,59,999);
             
             // Compare expenses
             const expenseDate = new Date(e.date + 'T00:00:00');
             return expenseDate >= startOfWeek && expenseDate <= endOfWeek;
        }
    });
  }, [expenses, currentDate, view]);

  // Aggregate Data for Pie Chart & Percentage List
  const categoryMap: Record<string, number> = {};
  let totalAmount = 0;
  filteredExpenses.forEach(e => {
      categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount;
      totalAmount += e.amount;
  });

  const spendingData = Object.keys(categoryMap).map(key => ({
      name: key,
      value: categoryMap[key],
      percentage: totalAmount > 0 ? ((categoryMap[key] / totalAmount) * 100).toFixed(1) : 0
  })).sort((a,b) => b.value - a.value);

  // Aggregate Data for Bar Chart (Trend)
  let trendData: { name: string; amount: number; }[] = [];
  
  if (view === 'Week') {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const dayMap: Record<string, number> = {};
      days.forEach(d => dayMap[d] = 0);
      
      filteredExpenses.forEach(e => {
          // Adjust date to get correct weekday even with timezone offset issues for simplified dates
          const d = new Date(e.date + 'T12:00:00'); 
          const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
          if (dayMap[dayName] !== undefined) dayMap[dayName] += e.amount;
      });
      trendData = days.map(day => ({ name: day, amount: dayMap[day] }));
  } else if (view === 'Month') {
      // Group by days 1-31
      const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
      const dailyData: number[] = new Array(daysInMonth + 1).fill(0);

      filteredExpenses.forEach(e => {
          const d = new Date(e.date + 'T12:00:00');
          const day = d.getDate();
          if (dailyData[day] !== undefined) dailyData[day] += e.amount;
      });
      
      // Filter to show all days or just non-zero? All days looks better for trend.
      // But 31 bars is tight. Let's just map all.
      trendData = [];
      for(let i=1; i<=daysInMonth; i++) {
         trendData.push({ name: `${i}`, amount: dailyData[i] });
      }
  } else {
      // Year: Months
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthMap: Record<string, number> = {};
      months.forEach(m => monthMap[m] = 0);
      filteredExpenses.forEach(e => {
          const d = new Date(e.date + 'T12:00:00');
          const mName = d.toLocaleDateString('en-US', { month: 'short' });
          if (monthMap[mName] !== undefined) monthMap[mName] += e.amount;
      });
      trendData = months.map(m => ({ name: m, amount: monthMap[m] }));
  }

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });
  const displayLabel = view === 'Week' ? 'This Week' : view === 'Month' ? monthName : currentDate.getFullYear().toString();

  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      <div className="px-2">
         <h1 className="text-2xl font-bold text-finova-text dark:text-white">Analytics</h1>
         <p className="text-finova-textLight dark:text-gray-400 text-sm mt-1">Overview for {displayLabel}</p>
      </div>

      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mx-2">
          {['Week', 'Month', 'Year'].map((v) => (
              <button 
                  key={v} 
                  onClick={() => setView(v as any)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${view === v ? 'bg-white dark:bg-gray-700 shadow-sm text-finova-text dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
              >
                  {v}
              </button>
          ))}
      </div>

      <Card>
        <h3 className="text-lg font-semibold text-finova-text dark:text-white mb-6">Spending Breakdown</h3>
        {spendingData.length > 0 ? (
            <>
            <div className="h-64 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                <Pie
                    data={spendingData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                >
                    {spendingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    formatter={(value: number) => [`${value.toFixed(2)}`, 'Amount']}
                />
                </PieChart>
            </ResponsiveContainer>
            {/* Center Total */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                <p className="text-xs text-gray-500">Total</p>
                <p className="text-xl font-bold text-finova-text dark:text-white">{totalAmount.toFixed(0)}</p>
            </div>
            </div>

            {/* Percentage Graph / List */}
            <div className="space-y-4 mt-6">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Category Distribution</h4>
                {spendingData.map((item, index) => (
                    <div key={item.name} className="space-y-1">
                        <div className="flex justify-between text-sm">
                            <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-medium">
                                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                {item.name}
                            </span>
                            <span className="font-bold text-gray-900 dark:text-white">{item.percentage}%</span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div 
                                className="h-full rounded-full transition-all duration-500" 
                                style={{ width: `${item.percentage}%`, backgroundColor: COLORS[index % COLORS.length] }}
                            />
                        </div>
                    </div>
                ))}
            </div>
            </>
        ) : (
            <div className="h-32 flex items-center justify-center text-gray-400">No data for this period</div>
        )}
      </Card>

      <Card>
        <h3 className="text-lg font-semibold text-finova-text dark:text-white mb-6">Activity Volume</h3>
        <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData}>
                    <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 10, fill: '#9CA3AF' }} 
                        dy={10} 
                        interval={view === 'Month' ? 4 : 0} // Skip ticks for month view to avoid clutter
                    />
                    <Tooltip 
                        cursor={{ fill: '#F3F4F6' }}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        formatter={(value: number) => [`${value.toFixed(2)}`, 'Spent']}
                    />
                    <Bar dataKey="amount" fill="#8B78FF" radius={[4, 4, 4, 4]} barSize={view === 'Month' ? 6 : 20} />
                </BarChart>
            </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};

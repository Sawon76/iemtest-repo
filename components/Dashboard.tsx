
import React, { useState } from 'react';
import { Card } from './ui/Card';
import { MonthlyStats, Expense, UserProfile, RecurringTransaction } from '../types';
import { ArrowLeft, ArrowRight, Plus, Calendar, TrendingUp, TrendingDown, Layers, Wallet, Trash2, Edit2, Repeat, CheckSquare, Square, X } from 'lucide-react';
import { AddExpenseModal } from './AddExpenseModal';
import { RecurringManager } from './RecurringManager';

interface DashboardProps {
  stats: MonthlyStats;
  expenses: Expense[];
  currentDate: Date;
  profile: UserProfile;
  recurringRules?: RecurringTransaction[];
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onAddExpense: (data: any, isRecurringRule: boolean) => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
  onBulkDeleteExpenses: (ids: string[]) => void;
  
  // Recurring Handlers
  onToggleRecurring?: (id: string, status: boolean) => void;
  onSkipRecurring?: (id: string, date: string) => void;
  onDeleteRecurringRule?: (id: string) => void;
}

const formatCompactNumber = (num: number) => {
  if (Math.abs(num) >= 1000000) {
    return new Intl.NumberFormat('en-US', {
      notation: "compact",
      maximumFractionDigits: 2
    }).format(num);
  }
  return num.toLocaleString('en-US', { maximumFractionDigits: 2 });
};

export const Dashboard: React.FC<DashboardProps> = ({ 
  stats, 
  expenses, 
  currentDate, 
  profile,
  recurringRules = [],
  onPrevMonth, 
  onNextMonth, 
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
  onBulkDeleteExpenses,
  onToggleRecurring,
  onSkipRecurring,
  onDeleteRecurringRule
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRecurringMgrOpen, setIsRecurringMgrOpen] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState<Expense | undefined>(undefined);
  
  // Bulk Selection State
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });
  const avatarUrl = profile.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name || 'User')}&background=random&size=512`;
  const currency = profile.currencySymbol || '$';

  const handleOpenAdd = () => {
    setExpenseToEdit(undefined);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (expense: Expense) => {
    setExpenseToEdit(expense);
    setIsModalOpen(true);
  };

  const handleModalSave = (data: any, isRecurringRule: boolean) => {
    onAddExpense(data, isRecurringRule);
    setIsModalOpen(false);
  };

  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const exitSelectionMode = () => {
      setSelectionMode(false);
      setSelectedIds(new Set());
  };

  const handleBulkDelete = () => {
      if (selectedIds.size === 0) return;
      onBulkDeleteExpenses(Array.from(selectedIds));
      exitSelectionMode();
  };

  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      {/* Header with Month Nav */}
      <div className="flex justify-between items-center px-2">
        <div className="flex items-center gap-2 sm:gap-3">
            <button onClick={onPrevMonth} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <ArrowLeft size={20} className="text-finova-text dark:text-white" />
            </button>
            <div className="text-center">
                <h2 className="text-lg font-bold text-finova-text dark:text-white leading-none whitespace-nowrap">{monthName}</h2>
                <p className="text-[10px] text-finova-textLight dark:text-gray-400 font-medium uppercase tracking-wider mt-1">Overview</p>
            </div>
            <button onClick={onNextMonth} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <ArrowRight size={20} className="text-finova-text dark:text-white" />
            </button>
        </div>
        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden border-2 border-white dark:border-gray-800 shadow-sm flex-shrink-0">
          <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
        </div>
      </div>

      {/* Main Balance Card */}
      <div className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-indigo-200 dark:shadow-none"
           style={{ background: 'linear-gradient(135deg, #8B78FF 0%, #B9A9FF 100%)' }}>
        <div className="relative z-10">
          <p className="opacity-80 text-sm font-medium mb-1">Available for {currentDate.toLocaleString('default', { month: 'short' })}</p>
          <h2 className="text-4xl font-bold mb-6">{currency}{formatCompactNumber(stats.balance)}</h2>
          
          <div className="grid grid-cols-3 gap-2">
            <div>
                <p className="text-xs opacity-70">Budget</p>
                <p className="font-semibold text-sm">{currency}{formatCompactNumber(stats.budgetLimit)}</p>
            </div>
            <div>
                <p className="text-xs opacity-70">Rollover</p>
                <p className="font-semibold text-sm flex items-center gap-1">
                    {stats.rollover >= 0 ? '+' : ''}{currency}{formatCompactNumber(stats.rollover)}
                </p>
            </div>
            <div>
                <p className="text-xs opacity-70">Spent</p>
                <p className="font-semibold text-sm">-{currency}{formatCompactNumber(stats.totalSpent)}</p>
            </div>
          </div>
        </div>
        {/* Decorative Circles */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-900/10 rounded-full blur-xl"></div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-3 px-1">
         <Card className="!p-4 flex items-center gap-3">
             <div className="p-2.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-xl">
                 <TrendingDown size={20} />
             </div>
             <div>
                 <p className="text-xs text-finova-textLight dark:text-gray-400">Spent</p>
                 <p className="font-bold text-finova-text dark:text-white">{currency}{formatCompactNumber(stats.totalSpent)}</p>
             </div>
         </Card>
         <Card className="!p-4 flex items-center gap-3">
             <div className="p-2.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
                 <Layers size={20} />
             </div>
             <div>
                 <p className="text-xs text-finova-textLight dark:text-gray-400">Savings</p>
                 <p className="font-bold text-finova-text dark:text-white">{currency}{formatCompactNumber(stats.budgetLimit + stats.rollover - stats.totalSpent)}</p>
             </div>
         </Card>
      </div>

      {/* Expenses List */}
      <div>
        <div className="flex justify-between items-center mb-4 px-2">
            {selectionMode ? (
                <div className="flex items-center gap-2 w-full">
                    <span className="text-sm font-semibold text-finova-text dark:text-white">{selectedIds.size} Selected</span>
                    <div className="flex-1"></div>
                    {selectedIds.size > 0 && (
                        <button 
                            onClick={handleBulkDelete}
                            className="flex items-center gap-1 text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-1.5 rounded-full text-xs font-medium"
                        >
                            <Trash2 size={14} /> Delete
                        </button>
                    )}
                    <button 
                        onClick={exitSelectionMode}
                        className="p-1.5 bg-gray-100 dark:bg-gray-800 rounded-full"
                    >
                        <X size={16} className="text-gray-500" />
                    </button>
                </div>
            ) : (
                <>
                <h3 className="text-finova-text dark:text-white font-semibold">Monthly Expenses</h3>
                <div className="flex gap-2">
                    <button
                        onClick={() => setSelectionMode(true)}
                        className="flex items-center gap-1 text-gray-500 hover:text-finova-main dark:text-gray-400 dark:hover:text-finova-secondary text-xs font-medium px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 transition-colors"
                    >
                        <CheckSquare size={14} /> Select
                    </button>
                    <button
                        onClick={() => setIsRecurringMgrOpen(true)}
                        className="flex items-center gap-1 text-gray-500 hover:text-finova-main dark:text-gray-400 dark:hover:text-finova-secondary text-xs font-medium px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 transition-colors"
                    >
                        <Repeat size={14} /> Recurring
                    </button>
                    <button 
                        onClick={handleOpenAdd}
                        className="flex items-center gap-1 text-finova-main text-sm font-medium hover:bg-indigo-50 dark:hover:bg-gray-800 px-3 py-1.5 rounded-full transition-colors"
                    >
                        <Plus size={16} /> Add New
                    </button>
                </div>
                </>
            )}
        </div>

        {expenses.length === 0 ? (
            <div className="text-center py-10 opacity-50">
                <Wallet size={48} className="mx-auto mb-2 text-gray-300 dark:text-gray-600" />
                <p className="text-sm dark:text-gray-400">No expenses for this month</p>
            </div>
        ) : (
            <div className="space-y-3">
            {expenses.map((t) => (
                <Card 
                    key={t.id} 
                    onClick={() => selectionMode ? toggleSelection(t.id) : null}
                    className={`flex items-center gap-4 !p-4 group relative overflow-hidden transition-all ${selectionMode ? 'cursor-pointer' : ''} ${selectionMode && selectedIds.has(t.id) ? 'ring-2 ring-finova-main bg-indigo-50 dark:bg-indigo-900/10' : ''}`}
                >
                    {/* Checkbox for Selection Mode */}
                    {selectionMode && (
                        <div className="flex-shrink-0 text-finova-main">
                            {selectedIds.has(t.id) ? (
                                <CheckSquare size={22} className="fill-current" />
                            ) : (
                                <Square size={22} className="text-gray-300" />
                            )}
                        </div>
                    )}

                    {/* Icon */}
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 flex-shrink-0">
                        <TrendingDown size={20} />
                    </div>
                    
                    {/* Text & Tags */}
                    <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-finova-text dark:text-white truncate pr-2">{t.title}</h4>
                        <div className="flex items-center gap-2 flex-wrap mt-0.5">
                            <span className="text-xs text-finova-textLight dark:text-gray-400 px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-md whitespace-nowrap">{t.category}</span>
                            {t.frequency !== 'One-time' && (
                                <span className="text-[10px] text-finova-main dark:text-indigo-400 font-medium border border-indigo-100 dark:border-indigo-900 px-1.5 py-0.5 rounded-md flex items-center gap-1 whitespace-nowrap">
                                    <Calendar size={8} /> {t.frequency}
                                </span>
                            )}
                            {t.isGenerated && (
                                <span className="text-[10px] text-green-600 bg-green-50 dark:bg-green-900/20 px-1.5 py-0.5 rounded-md whitespace-nowrap">Auto</span>
                            )}
                        </div>
                    </div>

                    {/* Right Side: Amount & Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0 ml-auto">
                        <span className="font-bold text-finova-text dark:text-white mr-2 whitespace-nowrap">
                            -{currency}{t.amount.toFixed(2)}
                        </span>
                        
                        {!selectionMode && (
                            <div className="flex gap-1">
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleOpenEdit(t);
                                    }}
                                    className="text-gray-400 hover:text-finova-main dark:text-gray-600 dark:hover:text-finova-secondary transition-colors p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                                    title="Edit Expense"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (window.confirm("Are you sure you want to delete this expense?")) {
                                            onDeleteExpense(t.id);
                                        }
                                    }}
                                    className="text-gray-400 hover:text-red-500 dark:text-gray-600 dark:hover:text-red-400 transition-colors p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20"
                                    title="Delete Expense"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        )}
                    </div>
                </Card>
            ))}
            </div>
        )}
      </div>

      <AddExpenseModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleModalSave}
        selectedDate={currentDate}
        expenseToEdit={expenseToEdit}
        currencySymbol={currency}
      />

      <RecurringManager 
        isOpen={isRecurringMgrOpen}
        onClose={() => setIsRecurringMgrOpen(false)}
        rules={recurringRules}
        onToggleActive={onToggleRecurring || (() => {})}
        onSkipNext={onSkipRecurring || (() => {})}
        onDeleteRule={onDeleteRecurringRule || (() => {})}
        currencySymbol={currency}
      />
    </div>
  );
};

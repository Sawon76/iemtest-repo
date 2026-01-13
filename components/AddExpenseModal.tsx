
import React, { useState, useEffect } from 'react';
import { X, Calendar, Tag, Repeat, Clock, ArrowRightCircle } from 'lucide-react';
import { Expense, ExpenseFrequency, RecurringTransaction } from '../types';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any, isRecurringRule: boolean) => void;
  selectedDate: Date;
  expenseToEdit?: Expense;
  currencySymbol: string;
}

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  selectedDate, 
  expenseToEdit,
  currencySymbol
}) => {
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Food');
  const [frequency, setFrequency] = useState<ExpenseFrequency>(ExpenseFrequency.ONE_TIME);
  const [date, setDate] = useState('');
  
  // Recurring specific fields
  const [endDate, setEndDate] = useState('');
  const [time, setTime] = useState('09:00');

  // Reset or Populate form when modal opens
  useEffect(() => {
    if (isOpen) {
      if (expenseToEdit) {
        setAmount(expenseToEdit.amount.toString());
        setTitle(expenseToEdit.title);
        setCategory(expenseToEdit.category);
        setFrequency(expenseToEdit.frequency);
        setDate(expenseToEdit.date);
        // We generally edit instances here, so complex recurring edit isn't fully expanded from an instance
        // But if we were editing a rule, we'd populate endDate/time here.
        // For simplicity, editing an *instance* keeps it as a one-time edit or converts it.
        setEndDate('');
        setTime('09:00');
      } else {
        setAmount('');
        setTitle('');
        setCategory('Food');
        setFrequency(ExpenseFrequency.ONE_TIME);
        setEndDate('');
        setTime('09:00');
        
        const localDate = new Date(selectedDate);
        const year = localDate.getFullYear();
        const month = String(localDate.getMonth() + 1).padStart(2, '0');
        const today = new Date();
        const isCurrentMonth = today.getMonth() === localDate.getMonth() && today.getFullYear() === localDate.getFullYear();
        const day = isCurrentMonth ? String(today.getDate()).padStart(2, '0') : '01';
        
        setDate(`${year}-${month}-${day}`);
      }
    }
  }, [isOpen, expenseToEdit, selectedDate]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !title || !date) return;

    const isRecurring = frequency !== ExpenseFrequency.ONE_TIME;

    if (isRecurring) {
        const recurringRule: Partial<RecurringTransaction> = {
            title,
            amount: parseFloat(amount),
            category,
            frequency,
            startDate: date,
            endDate: endDate || undefined,
            time: time,
            isActive: true,
            skippedDates: []
        };
        onSave(recurringRule, true);
    } else {
        const expense: Partial<Expense> = {
            id: expenseToEdit?.id,
            title,
            amount: parseFloat(amount),
            category,
            frequency,
            date: date
        };
        onSave(expense, false);
    }
    
    onClose();
  };

  const categories = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills', 'Health', 'Education', 'Housing', 'Other'];

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-gray-900 w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl transform transition-all max-h-[90vh] overflow-y-auto no-scrollbar">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-finova-text dark:text-white">
            {expenseToEdit ? 'Edit Expense' : 'Add Expense'}
          </h2>
          <button onClick={onClose} className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
            <X size={20} className="text-gray-600 dark:text-gray-300" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 ml-1">Amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-finova-main font-bold text-lg">{currencySymbol}</span>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 dark:text-white rounded-xl py-3 pl-10 pr-4 text-lg font-semibold text-finova-text focus:outline-none focus:ring-2 focus:ring-finova-main/20"
                placeholder="0.00"
                step="0.01"
                autoFocus
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 ml-1">Description</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-800 dark:text-white rounded-xl p-3 text-finova-text focus:outline-none focus:ring-2 focus:ring-finova-main/20"
              placeholder="What is this for?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 ml-1">Category</label>
                <div className="relative">
                    <Tag size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <select 
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full bg-gray-50 dark:bg-gray-800 dark:text-white rounded-xl py-3 pl-9 pr-8 text-sm text-finova-text appearance-none focus:outline-none focus:ring-2 focus:ring-finova-main/20"
                    >
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
             </div>
             <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 ml-1">Frequency</label>
                <div className="relative">
                    <Repeat size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <select 
                        value={frequency}
                        onChange={(e) => setFrequency(e.target.value as ExpenseFrequency)}
                        className="w-full bg-gray-50 dark:bg-gray-800 dark:text-white rounded-xl py-3 pl-9 pr-8 text-sm text-finova-text appearance-none focus:outline-none focus:ring-2 focus:ring-finova-main/20"
                    >
                        <option value={ExpenseFrequency.ONE_TIME}>One-time</option>
                        <option value={ExpenseFrequency.DAILY}>Daily</option>
                        <option value={ExpenseFrequency.MONTHLY}>Monthly</option>
                        <option value={ExpenseFrequency.YEARLY}>Yearly</option>
                    </select>
                </div>
             </div>
          </div>

          {/* Conditional Recurring Fields */}
          {frequency !== ExpenseFrequency.ONE_TIME && (
            <div className="bg-finova-bg dark:bg-gray-800/50 p-4 rounded-xl space-y-4 animate-fade-in border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-2 text-finova-main text-xs font-semibold uppercase tracking-wider">
                    <Repeat size={12} /> Recurring Settings
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 ml-1">From Date</label>
                        <div className="relative">
                            <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input 
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-full bg-white dark:bg-gray-800 dark:text-white rounded-xl py-2.5 pl-9 pr-2 text-sm focus:outline-none focus:ring-2 focus:ring-finova-main/20"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 ml-1">To Date (Optional)</label>
                        <div className="relative">
                            <ArrowRightCircle size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input 
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full bg-white dark:bg-gray-800 dark:text-white rounded-xl py-2.5 pl-9 pr-2 text-sm focus:outline-none focus:ring-2 focus:ring-finova-main/20"
                                placeholder="Forever"
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 ml-1">Process Time</label>
                    <div className="relative">
                        <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input 
                            type="time"
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                            className="w-full bg-white dark:bg-gray-800 dark:text-white rounded-xl py-2.5 pl-9 pr-2 text-sm focus:outline-none focus:ring-2 focus:ring-finova-main/20"
                        />
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1 ml-1">
                        Expense will be added automatically at this time on due dates.
                    </p>
                </div>
            </div>
          )}

          <button 
            type="submit" 
            className="w-full bg-finova-main text-white font-semibold py-4 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none active:scale-95 transition-transform mt-4"
          >
            {expenseToEdit ? 'Save Changes' : (frequency !== ExpenseFrequency.ONE_TIME ? 'Set Recurring Rule' : 'Add Expense')}
          </button>
        </form>
      </div>
    </div>
  );
};

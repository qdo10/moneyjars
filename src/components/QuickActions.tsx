'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, ArrowLeftRight, X } from 'lucide-react';
import { Jar } from '@/lib/types';

interface QuickActionsProps {
  jars: Jar[];
  onAction: (type: 'fill' | 'spend' | 'transfer', jarId: string, amount: number, note?: string, toJarId?: string) => Promise<void>;
}

type ActionType = 'fill' | 'spend' | 'transfer' | null;

export function QuickActions({ jars, onAction }: QuickActionsProps) {
  const [activeAction, setActiveAction] = useState<ActionType>(null);
  const [selectedJar, setSelectedJar] = useState<string>('');
  const [toJar, setToJar] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!selectedJar || !amount || parseFloat(amount) <= 0) return;
    
    setLoading(true);
    try {
      await onAction(
        activeAction!,
        selectedJar,
        parseFloat(amount),
        note || undefined,
        activeAction === 'transfer' ? toJar : undefined
      );
      // Reset
      setActiveAction(null);
      setSelectedJar('');
      setToJar('');
      setAmount('');
      setNote('');
    } finally {
      setLoading(false);
    }
  };

  const actionConfig = {
    fill: { icon: Plus, label: 'Add Money', color: '#34D399', verb: 'Add to' },
    spend: { icon: Minus, label: 'Log Spending', color: '#FF6B6B', verb: 'Spend from' },
    transfer: { icon: ArrowLeftRight, label: 'Transfer', color: '#60A5FA', verb: 'From' },
  };

  return (
    <>
      {/* Action Buttons */}
      <div className="flex gap-3 mb-6">
        {(['fill', 'spend', 'transfer'] as const).map((action) => {
          const config = actionConfig[action];
          const Icon = config.icon;
          return (
            <button
              key={action}
              onClick={() => setActiveAction(action)}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-medium transition-all btn-press"
              style={{ 
                backgroundColor: `${config.color}15`,
                color: config.color,
              }}
            >
              <Icon className="w-5 h-5" />
              <span className="hidden sm:inline">{config.label}</span>
            </button>
          );
        })}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {activeAction && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4"
            onClick={() => setActiveAction(null)}
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="bg-white rounded-3xl p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">{actionConfig[activeAction].label}</h2>
                <button 
                  onClick={() => setActiveAction(null)}
                  className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Jar Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {actionConfig[activeAction].verb}
                  </label>
                  <select
                    value={selectedJar}
                    onChange={(e) => setSelectedJar(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF6B6B] focus:ring-2 focus:ring-[#FF6B6B]/20 outline-none transition bg-white"
                  >
                    <option value="">Select a jar...</option>
                    {jars.map((jar) => (
                      <option key={jar.id} value={jar.id}>
                        {jar.emoji} {jar.name} (${jar.balance.toFixed(0)})
                      </option>
                    ))}
                  </select>
                </div>

                {/* To Jar (for transfer) */}
                {activeAction === 'transfer' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      To
                    </label>
                    <select
                      value={toJar}
                      onChange={(e) => setToJar(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF6B6B] focus:ring-2 focus:ring-[#FF6B6B]/20 outline-none transition bg-white"
                    >
                      <option value="">Select destination jar...</option>
                      {jars.filter(j => j.id !== selectedJar).map((jar) => (
                        <option key={jar.id} value={jar.id}>
                          {jar.emoji} {jar.name} (${jar.balance.toFixed(0)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Amount */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">$</span>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0"
                      className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF6B6B] focus:ring-2 focus:ring-[#FF6B6B]/20 outline-none transition text-2xl font-bold"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                {/* Note */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Note (optional)
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={activeAction === 'spend' ? 'e.g., Groceries at Trader Joe\'s' : 'e.g., Paycheck'}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF6B6B] focus:ring-2 focus:ring-[#FF6B6B]/20 outline-none transition"
                  />
                </div>

                {/* Submit */}
                <button
                  onClick={handleSubmit}
                  disabled={loading || !selectedJar || !amount || (activeAction === 'transfer' && !toJar)}
                  className="w-full py-4 rounded-xl font-semibold text-white transition disabled:opacity-50"
                  style={{ backgroundColor: actionConfig[activeAction].color }}
                >
                  {loading ? 'Processing...' : `${actionConfig[activeAction].label}`}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

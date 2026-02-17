'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import { JAR_COLORS, JAR_EMOJIS, JarColor } from '@/lib/types';

interface CreateJarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (data: { name: string; emoji: string; color: string; target_amount: number | null }) => Promise<void>;
  isPro: boolean;
  jarCount: number;
}

export function CreateJarModal({ isOpen, onClose, onCreate, isPro, jarCount }: CreateJarModalProps) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('💰');
  const [color, setColor] = useState<JarColor>('coral');
  const [hasGoal, setHasGoal] = useState(false);
  const [targetAmount, setTargetAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const canCreate = isPro || jarCount < 3;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      await onCreate({
        name: name.trim(),
        emoji,
        color: JAR_COLORS[color],
        target_amount: hasGoal && targetAmount ? parseFloat(targetAmount) : null,
      });
      // Reset form
      setName('');
      setEmoji('💰');
      setColor('coral');
      setHasGoal(false);
      setTargetAmount('');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="bg-white rounded-3xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Create New Jar</h2>
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!canCreate ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="font-bold text-lg mb-2">Upgrade to Pro</h3>
                <p className="text-gray-600 mb-6">
                  You&apos;ve reached the free limit of 3 jars. Upgrade to Pro for unlimited jars and shared budgeting!
                </p>
                <a
                  href="/dashboard/billing"
                  className="inline-block bg-[#FF6B6B] text-white px-6 py-3 rounded-xl font-semibold"
                >
                  Upgrade for $4.99/mo
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Preview */}
                <div className="flex justify-center mb-2">
                  <div 
                    className="w-20 h-28 rounded-2xl border-4 flex items-center justify-center text-3xl relative overflow-hidden"
                    style={{ borderColor: JAR_COLORS[color] }}
                  >
                    <div 
                      className="absolute bottom-0 left-0 right-0 h-1/3 opacity-30"
                      style={{ backgroundColor: JAR_COLORS[color] }}
                    />
                    <span className="relative z-10">{emoji}</span>
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Jar Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Groceries, Date Night, Vacation"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF6B6B] focus:ring-2 focus:ring-[#FF6B6B]/20 outline-none transition"
                    required
                  />
                </div>

                {/* Emoji */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Icon
                  </label>
                  <div className="grid grid-cols-8 gap-2">
                    {JAR_EMOJIS.map((e) => (
                      <button
                        key={e}
                        type="button"
                        onClick={() => setEmoji(e)}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl transition ${
                          emoji === e ? 'bg-gray-100 ring-2 ring-[#FF6B6B]' : 'hover:bg-gray-50'
                        }`}
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Color
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    {(Object.keys(JAR_COLORS) as JarColor[]).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        className={`w-10 h-10 rounded-full transition ${
                          color === c ? 'ring-2 ring-offset-2 ring-gray-400' : ''
                        }`}
                        style={{ backgroundColor: JAR_COLORS[c] }}
                      />
                    ))}
                  </div>
                </div>

                {/* Goal */}
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasGoal}
                      onChange={(e) => setHasGoal(e.target.checked)}
                      className="w-5 h-5 rounded border-gray-300 text-[#FF6B6B] focus:ring-[#FF6B6B]"
                    />
                    <span className="text-sm font-medium text-gray-700">Set a savings goal</span>
                  </label>
                  
                  {hasGoal && (
                    <div className="mt-3 relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                      <input
                        type="number"
                        value={targetAmount}
                        onChange={(e) => setTargetAmount(e.target.value)}
                        placeholder="1000"
                        className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF6B6B] focus:ring-2 focus:ring-[#FF6B6B]/20 outline-none transition"
                        min="1"
                      />
                    </div>
                  )}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading || !name.trim()}
                  className="w-full bg-[#FF6B6B] text-white py-4 rounded-xl font-semibold hover:bg-[#e85555] transition disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Jar'}
                </button>

                {!isPro && (
                  <p className="text-center text-sm text-gray-500">
                    {3 - jarCount} free {3 - jarCount === 1 ? 'jar' : 'jars'} remaining
                  </p>
                )}
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

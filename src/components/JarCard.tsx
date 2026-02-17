'use client';

import { motion } from 'framer-motion';
import { Users, Target, MoreVertical } from 'lucide-react';
import { Jar } from '@/lib/types';
import Link from 'next/link';

interface JarCardProps {
  jar: Jar;
  index: number;
}

export function JarCard({ jar, index }: JarCardProps) {
  const progress = jar.target_amount 
    ? Math.min((jar.balance / jar.target_amount) * 100, 100) 
    : null;

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link href={`/jar/${jar.id}`}>
        <div 
          className="bg-white rounded-3xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer border border-gray-100 relative overflow-hidden group"
        >
          {/* Background fill indicator */}
          {progress !== null && (
            <div 
              className="absolute bottom-0 left-0 right-0 opacity-20 transition-all"
              style={{ 
                height: `${progress}%`,
                backgroundColor: jar.color,
              }}
            />
          )}

          <div className="relative z-10">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div 
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                style={{ backgroundColor: `${jar.color}20` }}
              >
                {jar.emoji}
              </div>
              <div className="flex items-center gap-2">
                {jar.is_shared && (
                  <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center">
                    <Users className="w-4 h-4 text-purple-600" />
                  </div>
                )}
                <button 
                  className="w-7 h-7 rounded-full hover:bg-gray-100 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                  onClick={(e) => {
                    e.preventDefault();
                    // Menu action
                  }}
                >
                  <MoreVertical className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>

            {/* Name & Balance */}
            <h3 className="font-semibold text-gray-900 mb-1">{jar.name}</h3>
            <p className="text-2xl font-bold" style={{ color: jar.color }}>
              {formatMoney(jar.balance)}
            </p>

            {/* Goal Progress */}
            {jar.target_amount && (
              <div className="mt-3">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-500 flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    Goal
                  </span>
                  <span className="font-medium">{formatMoney(jar.target_amount)}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ delay: 0.3 + index * 0.05, duration: 0.5 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: jar.color }}
                  />
                </div>
                {progress !== null && progress >= 100 && (
                  <p className="text-xs text-green-600 font-medium mt-1 flex items-center gap-1">
                    🎉 Goal reached!
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

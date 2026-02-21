'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/stores/gameStore';
import { calcCumulativeDebt } from '@/lib/calculations';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function CompletePage() {
  const router = useRouter();
  const { status, setup, years, fullRestart } = useGameStore();

  useEffect(() => {
    if (status !== 'completed') {
      router.push(status === 'playing' ? '/game' : status === 'gameover' ? '/gameover' : '/');
    }
  }, [status, router]);

  if (status !== 'completed' || !setup) return null;

  const finalDebt = calcCumulativeDebt(years, setup.endAge, setup.area);
  const totalYears = setup.endAge - setup.startAge;
  const isSurplus = finalDebt === 0;

  const handleRestart = () => {
    fullRestart();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl">
        <CardHeader className="text-center">
          <div className="text-5xl mb-3">{isSurplus ? '🎉' : '😮‍💨'}</div>
          <CardTitle className="text-2xl font-bold text-green-700">
            {setup.endAge}歳まで走り切りました！
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <p className="text-gray-700 text-sm mb-3">
              {setup.startAge}歳から{setup.endAge}歳まで、{totalYears}年間のシミュレーション完了
            </p>
            {isSurplus ? (
              <p className="font-bold text-green-700 text-lg">
                赤字なしでゴール！素晴らしい収支管理です。
              </p>
            ) : (
              <div>
                <p className="font-bold text-orange-700 text-lg">ゴール時の累積負債</p>
                <p className="text-3xl font-bold text-red-600 mt-1">{finalDebt.toLocaleString()}万円</p>
                <p className="text-gray-500 text-xs mt-2">現実の家計では早めの見直しが重要です</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 text-center text-sm">
            <div className="bg-white rounded-lg p-3 border">
              <p className="text-gray-500">スタート年齢</p>
              <p className="font-bold text-lg">{setup.startAge}歳</p>
            </div>
            <div className="bg-white rounded-lg p-3 border">
              <p className="text-gray-500">エリア</p>
              <p className="font-bold text-lg">{setup.area === 'rural' ? '地方 🏡' : '都心 🏢'}</p>
            </div>
          </div>

          <Button onClick={handleRestart} className="w-full font-bold">
            🔄 もう一度シミュレーション
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

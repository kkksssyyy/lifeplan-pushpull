'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/stores/gameStore';
import { getGameoverMessage } from '@/lib/gameLogic';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function GameoverPage() {
  const router = useRouter();
  const { status, gameoverReason, years, rewindToMark, fullRestart } = useGameStore();

  // ゲームオーバー状態でなければリダイレクト
  useEffect(() => {
    if (status !== 'gameover') {
      router.push(status === 'playing' ? '/game' : '/');
    }
  }, [status, router]);

  if (status !== 'gameover' || !gameoverReason) return null;

  const { title, body } = getGameoverMessage(gameoverReason);

  // マーク済みの年齢を取得
  const markedAges = Object.entries(years)
    .filter(([, yearState]) => yearState.isMarked)
    .map(([age]) => Number(age))
    .sort((a, b) => a - b);

  const handleRewind = (age: number) => {
    rewindToMark(age);
    router.push('/game');
  };

  const handleFullRestart = () => {
    fullRestart();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl">
        <CardHeader className="text-center">
          <div className="text-5xl mb-3">💸</div>
          <CardTitle className="text-2xl font-bold text-red-700">
            ゲームオーバー
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 理由メッセージ */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <p className="font-bold text-red-700 text-lg mb-1">{title}</p>
            <p className="text-gray-600 text-sm">{body}</p>
          </div>

          {/* 巻き戻し選択 */}
          {markedAges.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2 text-center">
                ★ マーク済みの年齢から再開
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {markedAges.map((age) => (
                  <Button
                    key={age}
                    variant="outline"
                    onClick={() => handleRewind(age)}
                    className="border-yellow-400 text-yellow-700 hover:bg-yellow-50"
                  >
                    ★ {age}歳から再開
                  </Button>
                ))}
              </div>
            </div>
          )}

          {markedAges.length === 0 && (
            <p className="text-sm text-gray-400 text-center">
              マーク済みの年齢がありません
            </p>
          )}

          {/* 完全リスタート */}
          <div className="border-t pt-4">
            <Button
              onClick={handleFullRestart}
              variant="outline"
              className="w-full"
            >
              🔄 最初からやり直す
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

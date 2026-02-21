'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/stores/gameStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { Area } from '@/types/game';

const setupSchema = z.object({
  startAge: z.number().min(15, '15歳以上').max(60, '60歳以下'),
  endAge: z.number().min(60, '60歳以上').max(100, '100歳以下'),
  area: z.enum(['rural', 'urban']),
  annualIncome: z.number().min(100, '100万円以上').max(3000, '3000万円以下'),
}).refine((data) => data.endAge > data.startAge + 5, {
  message: '終了年齢は開始年齢より5歳以上大きくしてください',
  path: ['endAge'],
});

type SetupFormValues = z.infer<typeof setupSchema>;

export const SetupForm = () => {
  const router = useRouter();
  const { initGame, status } = useGameStore();

  // 既にゲーム中の場合はリダイレクト
  useEffect(() => {
    if (status === 'playing') {
      router.push('/game');
    } else if (status === 'gameover') {
      router.push('/gameover');
    }
  }, [status, router]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SetupFormValues>({
    resolver: zodResolver(setupSchema),
    defaultValues: {
      startAge: 22,
      endAge: 80,
      area: 'urban',
      annualIncome: 300,
    },
  });

  const selectedArea = watch('area');

  const onSubmit = (data: SetupFormValues) => {
    initGame({
      startAge: data.startAge,
      endAge: data.endAge,
      area: data.area as Area,
      annualIncome: data.annualIncome,
    });
    router.push('/game');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-indigo-700">
            ライフプランシミュレーター
          </CardTitle>
          <CardDescription className="text-base mt-2">
            あなたの人生の収支を「ぷよ」で実感しよう
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

            {/* エリア選択 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                住むエリア
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(['rural', 'urban'] as const).map((area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => setValue('area', area)}
                    className={`p-4 rounded-lg border-2 text-center transition-all ${
                      selectedArea === area
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-semibold'
                        : 'border-gray-200 hover:border-gray-300 text-gray-600'
                    }`}
                  >
                    <div className="text-2xl mb-1">{area === 'rural' ? '🏡' : '🏢'}</div>
                    <div className="font-medium">{area === 'rural' ? '地方' : '都心'}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {area === 'rural' ? '家賃安い・車必須' : '家賃高い・電車中心'}
                    </div>
                  </button>
                ))}
              </div>
              {errors.area && (
                <p className="text-red-500 text-sm mt-1">{errors.area.message}</p>
              )}
            </div>

            {/* 現在年齢 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                スタート年齢
              </label>
              <Input
                type="number"
                {...register('startAge', { valueAsNumber: true })}
                className="w-full"
                placeholder="22"
              />
              <p className="text-xs text-gray-500 mt-1">15〜60歳</p>
              {errors.startAge && (
                <p className="text-red-500 text-sm mt-1">{errors.startAge.message}</p>
              )}
            </div>

            {/* 終了年齢 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                シミュレーション終了年齢
              </label>
              <Input
                type="number"
                {...register('endAge', { valueAsNumber: true })}
                className="w-full"
                placeholder="80"
              />
              <p className="text-xs text-gray-500 mt-1">60〜100歳</p>
              {errors.endAge && (
                <p className="text-red-500 text-sm mt-1">{errors.endAge.message}</p>
              )}
            </div>

            {/* 年収 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                現在の年収
              </label>
              <div className="relative">
                <Input
                  type="number"
                  {...register('annualIncome', { valueAsNumber: true })}
                  className="w-full pr-10"
                  placeholder="300"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                  万円
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">100〜3000万円</p>
              {errors.annualIncome && (
                <p className="text-red-500 text-sm mt-1">{errors.annualIncome.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full h-12 text-base font-semibold">
              シミュレーション開始
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

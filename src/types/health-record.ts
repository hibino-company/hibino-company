// 健康記録で使うデータの型を定義するファイルです。

// 1〜5の5段階で記録する体調・気分の値です。
export type HealthLevel = 1 | 2 | 3 | 4 | 5;

// SQLiteから読み込んだ健康記録のデータです。
export type HealthRecord = {
  id: string;
  date: string;
  physicalCondition: HealthLevel | null;
  mood: HealthLevel | null;
  memo: string | null;
  createdAt: string;
};

// 新しい健康記録を作るときに渡すデータです。
// 体調・気分・メモは、どれか一つだけでも入力できます。
export type CreateHealthRecordInput = {
  date: string;
  physicalCondition?: HealthLevel | null;
  mood?: HealthLevel | null;
  memo?: string | null;
};

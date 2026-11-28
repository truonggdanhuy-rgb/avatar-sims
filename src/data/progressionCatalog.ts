import {
  ActionId,
  BbqFoodId,
  CheckInState,
  DailyQuestKey,
  DailyQuestProgress,
  JoyboyDeliveryOrder,
  JoyboyDeliveryState,
  JoyboyTargetNpcId,
  PlayerActionDefinition,
  PlayerActionsState,
  PlayerLevelState,
} from '../types/game';

export const MAX_JOYBOY_DELIVERIES_PER_DAY = 2;

export function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export interface CheckInRewardSpec {
  day: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  title: string;
  coins: number;
  foodReward?: {
    foodId: BbqFoodId;
    name: string;
    qty: number;
  };
  bonusFoodReward?: {
    foodId: BbqFoodId;
    name: string;
    qty: number;
  };
  highlight?: boolean;
}

/**
 * Cân bằng kinh tế 7 ngày:
 * - Ngày 1-6: Xu tăng dần (40 -> 110 Xu) + kèm đồ ăn/nước uống cầm tay hữu ích.
 * - Ngày 7: Thưởng lớn Xu (350 Xu) + combo món ăn BBQ & Cola để kỷ niệm đủ tuần!
 */
export const CHECK_IN_REWARDS: CheckInRewardSpec[] = [
  {
    day: 1,
    title: 'Ngày 1 · Chào Buổi Sáng',
    coins: 40,
    foodReward: {foodId: 'drink_water', name: 'Nước Suối Mát', qty: 2},
  },
  {
    day: 2,
    title: 'Ngày 2 · Dạo Chơi Thị Trấn',
    coins: 55,
    foodReward: {foodId: 'bbq_corn_sausage', name: 'Bắp & Xúc Xích Nướng', qty: 1},
  },
  {
    day: 3,
    title: 'Ngày 3 · Năng Lượng Ngọt Ngào',
    coins: 70,
    foodReward: {foodId: 'drink_strawberry_milk', name: 'Sữa Dâu Hộp', qty: 2},
  },
  {
    day: 4,
    title: 'Ngày 4 · Giữa Tuần Sôi Nổi',
    coins: 85,
    foodReward: {foodId: 'bbq_meat_skewer', name: 'Xiên Thịt Nướng BBQ', qty: 1},
  },
  {
    day: 5,
    title: 'Ngày 5 · Thư Giãn Matcha',
    coins: 100,
    foodReward: {foodId: 'drink_matcha_can', name: 'Trà Xanh Matcha', qty: 2},
  },
  {
    day: 6,
    title: 'Ngày 6 · Cuối Tuần Rộn Ràng',
    coins: 120,
    foodReward: {foodId: 'bbq_grilled_fish', name: 'Cá Nướng Lá Chuối', qty: 2},
  },
  {
    day: 7,
    title: 'Ngày 7 · Đại Tiệc Chủ Nhật',
    coins: 360,
    foodReward: {foodId: 'bbq_grilled_fish', name: 'Cá Nướng Lá Chuối', qty: 2},
    bonusFoodReward: {foodId: 'drink_cola', name: 'Cola Mát Lạnh', qty: 2},
    highlight: true,
  },
];

export function createInitialCheckInState(): CheckInState {
  return {
    completedDays: 0,
    lastClaimDate: null,
  };
}

export interface DailyQuestDef {
  key: DailyQuestKey;
  title: string;
  desc: string;
  rewardCoins: number;
  badgeColor: string;
  accentBg: string;
}

/**
 * 8 nhiệm vụ hằng ngày trải rộng khắp mọi tính năng trong Thị Trấn Mây
 * Tổng tối đa: 295 Xu / ngày (cân bằng tốt, đủ khích lệ khám phá hết bản đồ)
 */
export const DAILY_QUEST_DEFS: DailyQuestDef[] = [
  {
    key: 'garden',
    title: 'Nhà Nông Chăm Chỉ',
    desc: 'Gieo hạt, tưới nước hoặc thu hoạch cây trồng tại Nông Trại',
    rewardCoins: 35,
    badgeColor: '#4E9A5A',
    accentBg: '#ECF7EE',
  },
  {
    key: 'livestock',
    title: 'Chủ Trại Vật Nuôi & Ao Cá',
    desc: 'Cho ăn, thu sản phẩm chuồng Gà/Vịt/Lợn/Bò hoặc Ao Thủy Sinh',
    rewardCoins: 35,
    badgeColor: '#C87636',
    accentBg: '#FFF4E6',
  },
  {
    key: 'fishing',
    title: 'Cần Thủ Thị Trấn',
    desc: 'Câu thành công ít nhất 1 con cá ở Sông, Hồ hoặc Biển Đảo Mây',
    rewardCoins: 40,
    badgeColor: '#2E7DA3',
    accentBg: '#E9F5FB',
  },
  {
    key: 'insects',
    title: 'Thợ Săn Côn Trùng',
    desc: 'Vung vợt bắt thành công 1 loài bướm hoặc bọ cánh cứng',
    rewardCoins: 35,
    badgeColor: '#5B9446',
    accentBg: '#EEF7E8',
  },
  {
    key: 'cooking',
    title: 'Đầu Bếp & Giao Đơn Hàng',
    desc: 'Xay nguyên liệu, nấu ăn tại Nhà/Nông Trại hoặc giao 1 Đơn Nông Trại',
    rewardCoins: 45,
    badgeColor: '#D46447',
    accentBg: '#FFF0EC',
  },
  {
    key: 'pet',
    title: 'Người Bạn Thú Cưng',
    desc: 'Cho thú cưng ăn, chơi đùa hoặc nhận nuôi thú cưng tại Cửa Hàng Pets',
    rewardCoins: 30,
    badgeColor: '#D97366',
    accentBg: '#FFF1F0',
  },
  {
    key: 'decor',
    title: 'Kiến Trúc Sư Sáng Tạo',
    desc: 'Mua hoặc đặt/sắp xếp 1 món Nội Thất Nhà hoặc Trang Trí Nông Trại',
    rewardCoins: 35,
    badgeColor: '#7D63A8',
    accentBg: '#F4EFFB',
  },
  {
    key: 'delivery',
    title: 'Shipper & Phong Cách',
    desc: 'Hoàn thành 1 đơn Giao Hàng cho Joyboy hoặc mua sắm tại Boutique Tina',
    rewardCoins: 40,
    badgeColor: '#2F82A6',
    accentBg: '#EBF7FC',
  },
];

export function createEmptyDailyQuestFlags(): Record<DailyQuestKey, boolean> {
  return {
    garden: false,
    livestock: false,
    fishing: false,
    insects: false,
    cooking: false,
    pet: false,
    decor: false,
    delivery: false,
  };
}

export function createEmptyDailyQuests(): DailyQuestProgress {
  return {
    date: getTodayDateKey(),
    tasks: createEmptyDailyQuestFlags(),
    claimed: createEmptyDailyQuestFlags(),
  };
}

export function normalizeDailyQuests(raw: unknown): DailyQuestProgress {
  const today = getTodayDateKey();
  const base = createEmptyDailyQuests();
  if (!raw || typeof raw !== 'object') return base;
  const parsed = raw as Partial<DailyQuestProgress> & {
    tasks?: Record<string, boolean>;
    claimed?: Record<string, boolean>;
  };
  if (parsed.date !== today) return base;
  const tasks = createEmptyDailyQuestFlags();
  const claimed = createEmptyDailyQuestFlags();
  for (const def of DAILY_QUEST_DEFS) {
    tasks[def.key] = Boolean(parsed.tasks?.[def.key]);
    claimed[def.key] = Boolean(parsed.claimed?.[def.key]);
  }
  // Backward migrate old 'dressup' flag into 'delivery'
  if (parsed.tasks?.dressup) tasks.delivery = true;
  if (parsed.claimed?.dressup) claimed.delivery = true;
  return {date: today, tasks, claimed};
}

export interface JoyboyTargetSpec {
  id: JoyboyTargetNpcId;
  npcName: string;
  locationHint: string;
  parcels: string[];
  rewardCoins: number;
}

export const JOYBOY_DELIVERY_TARGETS: JoyboyTargetSpec[] = [
  {
    id: 'koi',
    npcName: 'Koi (Sạp Cần & Vợt)',
    locationHint: 'Bờ Hồ Phía Nam Thị Trấn',
    parcels: ['Cuộn dây câu lụa xanh', 'Hộp phao cá chép may mắn', 'Bánh quy mật ong cho Koi'],
    rewardCoins: 55,
  },
  {
    id: 'ship',
    npcName: 'Ship (Sạp Thuyền)',
    locationHint: 'Bến Sông Khu Sinh Thái Phía Tây',
    parcels: ['La bàn đồng cổ điển', 'Sơn chống thấm gỗ sồi', 'Còi báo sương mù mini'],
    rewardCoins: 65,
  },
  {
    id: 'tina',
    npcName: 'Tina (Tiệm Thời Trang)',
    locationHint: 'Bên trong Cửa Hàng Thời Trang · Phía Tây Nam',
    parcels: ['Cuộn ruy-băng lụa hồng', 'Hộp khuy áo ngọc trai', 'Sách mẫu váy mùa xuân'],
    rewardCoins: 60,
  },
  {
    id: 'bob',
    npcName: 'Bob (Nội Thất)',
    locationHint: 'Bên trong Cửa Hàng Thời Trang & Nội Thất · Cánh Phải',
    parcels: ['Bộ cọ sơn tường pastel', 'Gói đinh vít đồng thau', 'Mẫu vải bọc sofa kem'],
    rewardCoins: 60,
  },
  {
    id: 'ivan',
    npcName: 'Ivan (Cửa Hàng Pets)',
    locationHint: 'Bên trong Cửa Hàng Pets · Phía Đông Nam',
    parcels: ['Túi hạt dinh dưỡng cá hồi', 'Chuông cổ xinh cho mèo', 'Vòng đồ chơi cho cún'],
    rewardCoins: 65,
  },
  {
    id: 'tun',
    npcName: 'Tun (Kumo Motors)',
    locationHint: 'Tầng 1 Trung Tâm Thương Mại May Mall',
    parcels: ['Bộ vòng bi ván trượt siêu mượt', 'Chuông xe đạp cổ điển', 'Bơm lốp mini sắc màu'],
    rewardCoins: 70,
  },
  {
    id: 'peppa',
    npcName: 'Peppa (Siêu Thị Mini)',
    locationHint: 'Tầng 1 May Mall · Cánh Phải',
    parcels: ['Hũ tiêu thơm hảo hạng', 'Gói giấy nến làm bánh', 'Hộp dâu tây sấy giòn'],
    rewardCoins: 70,
  },
  {
    id: 'cafe',
    npcName: 'Barista (Quán Cà Phê Mây)',
    locationHint: 'Tầng 1 May Mall · Cánh Trái',
    parcels: ['Túi hạt cà phê rang mộc', 'Siro caramel muối biển', 'Bộ ống hút tre xinh'],
    rewardCoins: 70,
  },
];

export function createInitialJoyboyDeliveryState(): JoyboyDeliveryState {
  return {
    date: getTodayDateKey(),
    completedCount: 0,
    activeOrder: null,
  };
}

export function normalizeJoyboyDeliveryState(raw: unknown): JoyboyDeliveryState {
  const today = getTodayDateKey();
  if (!raw || typeof raw !== 'object') return createInitialJoyboyDeliveryState();
  const parsed = raw as Partial<JoyboyDeliveryState>;
  if (parsed.date !== today) return createInitialJoyboyDeliveryState();
  return {
    date: today,
    completedCount:
      typeof parsed.completedCount === 'number'
        ? Math.max(0, Math.min(MAX_JOYBOY_DELIVERIES_PER_DAY, Math.floor(parsed.completedCount)))
        : 0,
    activeOrder: parsed.activeOrder ?? null,
  };
}

export function rollJoyboyDeliveryOrder(excludeNpcId?: JoyboyTargetNpcId): JoyboyDeliveryOrder {
  const pool = excludeNpcId
    ? JOYBOY_DELIVERY_TARGETS.filter((t) => t.id !== excludeNpcId)
    : JOYBOY_DELIVERY_TARGETS;
  const spec = pool[Math.floor(Math.random() * pool.length)] ?? JOYBOY_DELIVERY_TARGETS[0];
  const parcelName = spec.parcels[Math.floor(Math.random() * spec.parcels.length)];
  return {
    id: `joyboy_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    targetNpcId: spec.id,
    targetNpcName: spec.npcName,
    locationHint: spec.locationHint,
    parcelName,
    rewardCoins: spec.rewardCoins,
    createdAt: Date.now(),
  };
}

export const PLAYER_ACTION_SLOT_COUNT = 8;

export const PLAYER_ACTION_CATALOG: Record<ActionId, PlayerActionDefinition> = {
  happy: {
    id: 'happy',
    name: 'Vui vẻ',
    description: 'Nhảy cẫng lên hưng phấn, vẫy tay reo mừng đầy năng lượng.',
    durationSec: 3.4,
    accentColor: '#DF7A20',
    bgTint: '#FFF4E2',
  },
};

export const PLAYER_ACTION_LIST: PlayerActionDefinition[] = Object.values(PLAYER_ACTION_CATALOG);

export function createInitialPlayerActions(): PlayerActionsState {
  const equippedSlots: (ActionId | null)[] = Array.from(
    {length: PLAYER_ACTION_SLOT_COUNT},
    (_, idx) => (idx === 0 ? 'happy' : null),
  );
  return {
    ownedIds: ['happy'],
    equippedSlots,
  };
}

export function normalizePlayerActions(raw: unknown): PlayerActionsState {
  const base = createInitialPlayerActions();
  if (!raw || typeof raw !== 'object') return base;
  const parsed = raw as Partial<PlayerActionsState>;

  const ownedSet = new Set<ActionId>(['happy']);
  if (Array.isArray(parsed.ownedIds)) {
    for (const id of parsed.ownedIds) {
      if (typeof id === 'string' && id in PLAYER_ACTION_CATALOG) {
        ownedSet.add(id as ActionId);
      }
    }
  }
  const ownedIds = Array.from(ownedSet);

  const equippedSlots: (ActionId | null)[] = Array.from(
    {length: PLAYER_ACTION_SLOT_COUNT},
    () => null,
  );
  if (Array.isArray(parsed.equippedSlots)) {
    for (let i = 0; i < PLAYER_ACTION_SLOT_COUNT; i++) {
      const slotVal = parsed.equippedSlots[i];
      if (typeof slotVal === 'string' && ownedSet.has(slotVal as ActionId)) {
        equippedSlots[i] = slotVal as ActionId;
      }
    }
  } else {
    equippedSlots[0] = 'happy';
  }

  return {ownedIds, equippedSlots};
}

export const MAX_PLAYER_LEVEL = 100;

export interface LevelMilestoneReward {
  level: 10 | 30 | 50;
  title: string;
  description: string;
  rewardCoins: number;
  rewardCoinGame: number;
  badgeColor: string;
  accentBg: string;
}

export const LEVEL_MILESTONE_REWARDS: LevelMilestoneReward[] = [
  {
    level: 10,
    title: 'Quà Cư Dân Mới · Level 10',
    description: 'Mốc khởi đầu rực rỡ cho nhân vật tại Thị Trấn Mây',
    rewardCoins: 350,
    rewardCoinGame: 30,
    badgeColor: '#2E7D46',
    accentBg: '#EAF8EE',
  },
  {
    level: 30,
    title: 'Quà Công Dân Chăm Chỉ · Level 30',
    description: 'Phần thưởng dành cho nhân vật dày dạn kinh nghiệm',
    rewardCoins: 1000,
    rewardCoinGame: 85,
    badgeColor: '#2563EB',
    accentBg: '#EFF6FF',
  },
  {
    level: 50,
    title: 'Quà Huyền Thoại · Level 50',
    description: 'Kho báu tri ân nửa chặng đường đỉnh cao',
    rewardCoins: 2800,
    rewardCoinGame: 220,
    badgeColor: '#C25912',
    accentBg: '#FFF4E6',
  },
];

export const LEVEL_EXP_GUIDE = [
  {
    id: 'farm_order',
    label: 'Giao hàng Nông Trại',
    expRange: '25 – 75 EXP',
  },
  {
    id: 'fishing',
    label: 'Câu cá (Sông & Biển)',
    expRange: '16 – 34 EXP (+10 loài mới)',
  },
  {
    id: 'insects',
    label: 'Bắt côn trùng',
    expRange: '14 – 30 EXP (+10 loài mới)',
  },
  {
    id: 'parkour',
    label: 'Hoàn thành ván Parkour 3D',
    expRange: '85 – 105 EXP',
  },
  {
    id: 'obstacle',
    label: 'Hoàn thành ván Vượt Ngại Vật 3D',
    expRange: '80 – 100 EXP',
  },
];

export function getExpForNextLevel(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(level)));
  if (clamped >= MAX_PLAYER_LEVEL) return 0;
  return Math.round(80 + (clamped - 1) * 32 + Math.pow(clamped - 1, 1.55) * 4.2);
}

export function createInitialPlayerLevel(): PlayerLevelState {
  return {
    level: 1,
    exp: 0,
    totalExp: 0,
    claimedMilestones: [],
  };
}

export function normalizePlayerLevel(raw: unknown): PlayerLevelState {
  const base = createInitialPlayerLevel();
  if (!raw || typeof raw !== 'object') return base;
  const parsed = raw as Partial<PlayerLevelState>;
  const level =
    typeof parsed.level === 'number' && Number.isFinite(parsed.level)
      ? Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(parsed.level)))
      : 1;
  const maxForLvl = getExpForNextLevel(level);
  const exp =
    level >= MAX_PLAYER_LEVEL
      ? 0
      : typeof parsed.exp === 'number' && Number.isFinite(parsed.exp)
        ? Math.max(0, Math.min(Math.max(0, maxForLvl - 1), Math.floor(parsed.exp)))
        : 0;
  const totalExp =
    typeof parsed.totalExp === 'number' && Number.isFinite(parsed.totalExp)
      ? Math.max(0, Math.floor(parsed.totalExp))
      : 0;
  const claimedMilestones = Array.isArray(parsed.claimedMilestones)
    ? Array.from(
        new Set(
          parsed.claimedMilestones.filter(
            (v): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0,
          ),
        ),
      ).sort((a, b) => a - b)
    : [];
  return {level, exp, totalExp, claimedMilestones};
}

export function addPlayerExp(
  current: PlayerLevelState,
  gainAmount: number,
): {
  nextState: PlayerLevelState;
  gainedExp: number;
  leveledUp: boolean;
  oldLevel: number;
  newLevel: number;
} {
  const cleanGain = Math.max(0, Math.round(gainAmount));
  if (cleanGain <= 0) {
    return {
      nextState: current,
      gainedExp: 0,
      leveledUp: false,
      oldLevel: current.level,
      newLevel: current.level,
    };
  }

  const oldLevel = Math.max(1, Math.min(MAX_PLAYER_LEVEL, current.level));
  if (oldLevel >= MAX_PLAYER_LEVEL) {
    return {
      nextState: {
        ...current,
        level: MAX_PLAYER_LEVEL,
        exp: 0,
        totalExp: current.totalExp + cleanGain,
      },
      gainedExp: cleanGain,
      leveledUp: false,
      oldLevel: MAX_PLAYER_LEVEL,
      newLevel: MAX_PLAYER_LEVEL,
    };
  }

  let level = oldLevel;
  let exp = current.exp + cleanGain;
  const totalExp = current.totalExp + cleanGain;

  while (level < MAX_PLAYER_LEVEL) {
    const req = getExpForNextLevel(level);
    if (req <= 0 || exp < req) break;
    exp -= req;
    level += 1;
  }

  if (level >= MAX_PLAYER_LEVEL) {
    level = MAX_PLAYER_LEVEL;
    exp = 0;
  }

  return {
    nextState: {
      ...current,
      level,
      exp,
      totalExp,
    },
    gainedExp: cleanGain,
    leveledUp: level > oldLevel,
    oldLevel,
    newLevel: level,
  };
}

export function computeFarmOrderExp(rewardCoins: number, reqCount: number): number {
  const base = 22 + Math.round(rewardCoins * 0.28) + Math.max(0, reqCount - 1) * 5;
  return Math.max(25, Math.min(75, base));
}

export function computeFishCatchExp(rarity: 'common' | 'rare', isFirstDiscovery: boolean): number {
  return (rarity === 'rare' ? 34 : 16) + (isFirstDiscovery ? 10 : 0);
}

export function computeInsectCatchExp(
  rarity: 'common' | 'rare',
  isFirstDiscovery: boolean,
): number {
  return (rarity === 'rare' ? 30 : 14) + (isFirstDiscovery ? 10 : 0);
}

export function computeArcadeWinExp(
  gameId: 'parkour_climb' | 'obstacle_rush',
  bonusUnits = 0,
): number {
  if (gameId === 'parkour_climb') {
    return Math.min(105, 85 + Math.max(0, Math.floor(bonusUnits)));
  }
  return Math.min(100, 80 + Math.max(0, Math.floor(bonusUnits)) * 3);
}

export function getClaimableMilestoneCount(state: PlayerLevelState): number {
  return LEVEL_MILESTONE_REWARDS.filter(
    (m) => state.level >= m.level && !state.claimedMilestones.includes(m.level),
  ).length;
}



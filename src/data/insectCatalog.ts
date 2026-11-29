import {
  BugNetId,
  BugNetState,
  IndividualToolItemState,
  InsectDexRecord,
  InsectHabitat,
  InsectRarity,
  InsectSpeciesDefinition,
  InsectSpeciesId,
  ToolId,
  ToolRank,
} from '../types/game';

export const WOODEN_NET_PRICE = 90;
export const WOODEN_NET_MAX_DURABILITY = 25;
export const WOODEN_NET_FULL_REPAIR_COST = 28;

/** Vợt Tennis (Bậc A): kiểu dáng vợt thể thao đẹp mắt, giảm nhẹ hao mòn & +2 Xu mỗi con bắt được */
export const TENNIS_NET_PRICE = 340;
export const TENNIS_NET_MAX_DURABILITY = 30;
export const TENNIS_NET_FULL_REPAIR_COST = 32;
export const TENNIS_NET_DURABILITY_SAVE_PCT = 15;
export const TENNIS_NET_BONUS_COINS = 2;

export interface BugNetDefinition {
  id: BugNetId;
  toolId: ToolId;
  rank: ToolRank;
  name: string;
  price: number;
  maxDurability: number;
  fullRepairCost: number;
  durabilitySavePct: number;
  catchBonusCoins: number;
  subtitle: string;
  description: string;
}

export const BUG_NET_IDS: BugNetId[] = ['wooden', 'tennis'];

export const BUG_NET_CATALOG: Record<BugNetId, BugNetDefinition> = {
  wooden: {
    id: 'wooden',
    toolId: 'wooden_net',
    rank: 'B',
    name: 'Vợt Gỗ',
    price: WOODEN_NET_PRICE,
    maxDurability: WOODEN_NET_MAX_DURABILITY,
    fullRepairCost: WOODEN_NET_FULL_REPAIR_COST,
    durabilitySavePct: 0,
    catchBonusCoins: 0,
    subtitle: 'Cán gỗ cổ điển & túi lưới trắng sâu lòng',
    description:
      'Chiếc vợt tiêu chuẩn dùng để rón rén bắt côn trùng trên các khóm hoa, gốc cây và tảng đá.',
  },
  tennis: {
    id: 'tennis',
    toolId: 'tennis_net',
    rank: 'A',
    name: 'Vợt Tennis',
    price: TENNIS_NET_PRICE,
    maxDurability: TENNIS_NET_MAX_DURABILITY,
    fullRepairCost: TENNIS_NET_FULL_REPAIR_COST,
    durabilitySavePct: TENNIS_NET_DURABILITY_SAVE_PCT,
    catchBonusCoins: TENNIS_NET_BONUS_COINS,
    subtitle: 'Vợt thể thao trắng xanh viền vàng, mặt lưới ngôi sao năng động',
    description:
      'Vợt Bậc A kiểu dáng thể thao thời trang: giảm 15% hao mòn độ bền và thưởng thêm +2 Xu mỗi lần bắt trúng côn trùng.',
  },
};

export const BUG_NET_LIST: BugNetDefinition[] = BUG_NET_IDS.map((id) => BUG_NET_CATALOG[id]);

export function isBugNetId(val: unknown): val is BugNetId {
  return val === 'wooden' || val === 'tennis';
}

export function getActiveNetId(net?: BugNetState | null): BugNetId {
  if (!net) return 'wooden';
  if (isBugNetId(net.activeNetId)) return net.activeNetId;
  return 'wooden';
}

export function getNetItemState(
  net: BugNetState | null | undefined,
  netId: BugNetId,
): IndividualToolItemState {
  const def = BUG_NET_CATALOG[netId];
  const saved = net?.items?.[netId];
  if (saved && typeof saved === 'object') {
    const maxDur =
      typeof saved.maxDurability === 'number' && saved.maxDurability > 0
        ? saved.maxDurability
        : def.maxDurability;
    return {
      owned: Boolean(saved.owned),
      durability:
        typeof saved.durability === 'number'
          ? Math.max(0, Math.min(maxDur, Math.floor(saved.durability)))
          : maxDur,
      maxDurability: maxDur,
    };
  }
  return {
    owned: false,
    durability: def.maxDurability,
    maxDurability: def.maxDurability,
  };
}

export function syncBugNetState(
  net: BugNetState,
  preferredActiveId?: BugNetId,
): BugNetState {
  const items: Record<BugNetId, IndividualToolItemState> = {
    wooden: getNetItemState(net, 'wooden'),
    tennis: getNetItemState(net, 'tennis'),
  };
  const ownedIds = BUG_NET_IDS.filter((id) => items[id].owned);
  const candidate = preferredActiveId ?? getActiveNetId(net);
  const activeId: BugNetId = items[candidate]?.owned
    ? candidate
    : (ownedIds[0] ?? 'wooden');
  const activeItem = items[activeId];
  const anyOwned = ownedIds.length > 0;

  return {
    owned: anyOwned,
    equipped: anyOwned && Boolean(net.equipped),
    activeNetId: activeId,
    durability: activeItem.durability,
    maxDurability: activeItem.maxDurability,
    items,
  };
}

export function normalizeBugNetState(raw: unknown): BugNetState {
  if (!raw || typeof raw !== 'object') {
    return createInitialBugNet();
  }
  const n = raw as Partial<BugNetState>;
  if (n.items && typeof n.items === 'object') {
    return syncBugNetState({
      owned: Boolean(n.owned),
      equipped: Boolean(n.equipped),
      activeNetId: isBugNetId(n.activeNetId) ? n.activeNetId : 'wooden',
      durability: typeof n.durability === 'number' ? n.durability : WOODEN_NET_MAX_DURABILITY,
      maxDurability:
        typeof n.maxDurability === 'number' ? n.maxDurability : WOODEN_NET_MAX_DURABILITY,
      items: n.items,
    });
  }

  const legacyOwned = Boolean(n.owned);
  const legacyDur =
    typeof n.durability === 'number'
      ? Math.max(0, Math.min(WOODEN_NET_MAX_DURABILITY, Math.floor(n.durability)))
      : WOODEN_NET_MAX_DURABILITY;

  const items: Record<BugNetId, IndividualToolItemState> = {
    wooden: {
      owned: legacyOwned,
      durability: legacyDur,
      maxDurability: WOODEN_NET_MAX_DURABILITY,
    },
    tennis: {
      owned: false,
      durability: TENNIS_NET_MAX_DURABILITY,
      maxDurability: TENNIS_NET_MAX_DURABILITY,
    },
  };

  return syncBugNetState(
    {
      owned: legacyOwned,
      equipped: Boolean(legacyOwned && n.equipped),
      activeNetId: 'wooden',
      durability: items.wooden.durability,
      maxDurability: items.wooden.maxDurability,
      items,
    },
    'wooden',
  );
}

export function getNetDurabilitySavePct(net?: BugNetState | null): number {
  return BUG_NET_CATALOG[getActiveNetId(net)].durabilitySavePct;
}

export function getNetCatchBonusCoins(net?: BugNetState | null): number {
  return BUG_NET_CATALOG[getActiveNetId(net)].catchBonusCoins;
}

export function getNetToolId(net?: BugNetState | null): ToolId {
  return BUG_NET_CATALOG[getActiveNetId(net)].toolId;
}

export const INSECT_HABITAT_LABELS: Record<InsectHabitat, string> = {
  flower: 'Cụm hoa',
  bush: 'Bụi rậm',
  tree: 'Thân cây',
  rock: 'Tảng đá',
  water_edge: 'Ven hồ',
};

export function createInitialBugNet(): BugNetState {
  return {
    owned: false,
    equipped: false,
    activeNetId: 'wooden',
    durability: WOODEN_NET_MAX_DURABILITY,
    maxDurability: WOODEN_NET_MAX_DURABILITY,
    items: {
      wooden: {owned: false, durability: WOODEN_NET_MAX_DURABILITY, maxDurability: WOODEN_NET_MAX_DURABILITY},
      tennis: {owned: false, durability: TENNIS_NET_MAX_DURABILITY, maxDurability: TENNIS_NET_MAX_DURABILITY},
    },
  };
}

export function getNetRepairCost(
  durability: number,
  maxDurability: number,
  netId: BugNetId = 'wooden',
): number {
  const missing = Math.max(0, maxDurability - durability);
  if (missing <= 0) return 0;
  const fullCost = BUG_NET_CATALOG[netId]?.fullRepairCost ?? WOODEN_NET_FULL_REPAIR_COST;
  return Math.max(
    6,
    Math.ceil((missing / Math.max(1, maxDurability)) * fullCost),
  );
}

/**
 * Xác suất hao mòn độ bền vợt cân bằng chống lạm phát:
 * - Bắt trúng thường: ~40%
 * - Bắt trúng hiếm: ~55%
 * - Vung hụt: ~55%
 * Vợt Tennis giảm nhẹ 15% xác suất mất độ bền.
 */
export function rollNetDurabilityLoss(
  outcome: 'catch' | 'miss',
  rarity: InsectRarity = 'common',
  durabilitySavePct = 0,
): number {
  const baseChance =
    outcome === 'miss' ? 0.55 : rarity === 'rare' ? 0.55 : 0.4;
  const mul = Math.max(0.4, 1 - Math.max(0, durabilitySavePct) / 100);
  return Math.random() < baseChance * mul ? 1 : 0;
}

export const INSECT_CATALOG: Record<InsectSpeciesId, InsectSpeciesDefinition> = {
  buom_trang: {
    id: 'buom_trang',
    name: 'Bướm Cải Trắng',
    rarity: 'common',
    habitat: 'flower',
    shapeKind: 'butterfly',
    minMm: 36,
    maxMm: 58,
    basePrice: 3,
    pricePerMm: 0.03,
    dropWeight: 18,
    primaryColor: '#3A3A40',
    accentColor: '#2E2E35',
    wingColor: '#FFFDF7',
    description: 'Đôi cánh trắng muốt điểm chấm đen thanh thoát, hay lượn quanh các khóm hoa.',
  },
  ong_mat_vang: {
    id: 'ong_mat_vang',
    name: 'Ong Mật Vàng',
    rarity: 'common',
    habitat: 'flower',
    shapeKind: 'bee',
    minMm: 13,
    maxMm: 22,
    basePrice: 2,
    pricePerMm: 0.06,
    dropWeight: 16,
    primaryColor: '#F5B82E',
    accentColor: '#3B2816',
    wingColor: '#E5F7FF',
    description: 'Chăm chỉ hút mật hoa suốt buổi sáng với đôi cánh rung tít.',
  },
  bo_rua_do: {
    id: 'bo_rua_do',
    name: 'Bọ Rùa Bảy Chấm',
    rarity: 'common',
    habitat: 'bush',
    shapeKind: 'ladybug',
    minMm: 7,
    maxMm: 14,
    basePrice: 2,
    pricePerMm: 0.09,
    dropWeight: 15,
    primaryColor: '#E84848',
    accentColor: '#252124',
    wingColor: '#F77E7E',
    description: 'Vỏ cánh đỏ rực điểm bảy chấm đen tròn xoe, hay bò trên lá bụi rậm.',
  },
  chau_chau_dong: {
    id: 'chau_chau_dong',
    name: 'Châu Chấu Đồng',
    rarity: 'common',
    habitat: 'bush',
    shapeKind: 'grasshopper',
    minMm: 28,
    maxMm: 54,
    basePrice: 2,
    pricePerMm: 0.03,
    dropWeight: 15,
    primaryColor: '#76C143',
    accentColor: '#B8DE58',
    wingColor: '#98D964',
    description: 'Đôi càng sau khỏe khoắn bật nhảy rất xa khi nghe tiếng bước chân mạnh.',
  },
  bo_xit_xanh: {
    id: 'bo_xit_xanh',
    name: 'Bọ Xít Xanh',
    rarity: 'common',
    habitat: 'bush',
    shapeKind: 'stinkbug',
    minMm: 12,
    maxMm: 21,
    basePrice: 2,
    pricePerMm: 0.06,
    dropWeight: 14,
    primaryColor: '#56A954',
    accentColor: '#C5D86D',
    wingColor: '#73C26E',
    description: 'Thân hình khiên lục giác màu lá non ẩn mình rất khéo trong lùm cây.',
  },
  chuon_chuon_ot: {
    id: 'chuon_chuon_ot',
    name: 'Chuồn Chuồn Ớt',
    rarity: 'common',
    habitat: 'water_edge',
    shapeKind: 'dragonfly',
    minMm: 35,
    maxMm: 62,
    basePrice: 2,
    pricePerMm: 0.03,
    dropWeight: 14,
    primaryColor: '#E94F37',
    accentColor: '#9E2A2B',
    wingColor: '#DCF3FF',
    description: 'Thân đỏ chói như trái ớt chín, hay đậu trên cỏ ven hồ.',
  },
  chuon_chuon_tre: {
    id: 'chuon_chuon_tre',
    name: 'Chuồn Chuồn Tre',
    rarity: 'common',
    habitat: 'water_edge',
    shapeKind: 'dragonfly',
    minMm: 46,
    maxMm: 78,
    basePrice: 2,
    pricePerMm: 0.03,
    dropWeight: 12,
    primaryColor: '#48A9A6',
    accentColor: '#E4DF82',
    wingColor: '#E8F7F6',
    description: 'Chao liệng nhẹ nhàng qua mặt nước và các bụi lau ven bờ.',
  },
  ve_sau: {
    id: 've_sau',
    name: 'Ve Sầu Mùa Hạ',
    rarity: 'common',
    habitat: 'tree',
    shapeKind: 'cicada',
    minMm: 26,
    maxMm: 45,
    basePrice: 4,
    pricePerMm: 0.05,
    dropWeight: 11,
    primaryColor: '#6D4C3D',
    accentColor: '#9D7B52',
    wingColor: '#DDF2EB',
    description: 'Bám chặt trên vỏ thân cây sồi, cất tiếng râm ran ngày nắng.',
  },
  ve_sau_kim: {
    id: 've_sau_kim',
    name: 'Ve Sầu Kim Xanh',
    rarity: 'common',
    habitat: 'tree',
    shapeKind: 'cicada',
    minMm: 28,
    maxMm: 48,
    basePrice: 4,
    pricePerMm: 0.06,
    dropWeight: 12,
    primaryColor: '#2F7D4E',
    accentColor: '#D7B94B',
    wingColor: '#DFF7EA',
    description: 'Bám dọc trên thân cây thông và cây sồi, ánh xanh lục bảo rất nổi bật.',
  },
  bo_vo_si_cay: {
    id: 'bo_vo_si_cay',
    name: 'Bọ Vỏ Sĩ Nâu',
    rarity: 'common',
    habitat: 'tree',
    shapeKind: 'beetle',
    minMm: 20,
    maxMm: 36,
    basePrice: 4,
    pricePerMm: 0.06,
    dropWeight: 12,
    primaryColor: '#7B4E32',
    accentColor: '#C99664',
    wingColor: '#5C3720',
    description: 'Loài bọ cánh cứng bám chặt vỏ cây, vân sọc nâu vàng ngụy trang khéo léo.',
  },
  buom_duoi_nhan: {
    id: 'buom_duoi_nhan',
    name: 'Bướm Đuôi Nhạn Vàng',
    rarity: 'common',
    habitat: 'flower',
    shapeKind: 'butterfly',
    minMm: 55,
    maxMm: 86,
    basePrice: 3,
    pricePerMm: 0.02,
    dropWeight: 11,
    primaryColor: '#2E2926',
    accentColor: '#E5583B',
    wingColor: '#FAD149',
    description: 'Cánh vàng rực viền đen có hai đuôi nhạn mềm mại rất bắt mắt.',
  },
  bo_ngua_xanh: {
    id: 'bo_ngua_xanh',
    name: 'Bọ Ngựa Xanh',
    rarity: 'common',
    habitat: 'bush',
    shapeKind: 'mantis',
    minMm: 48,
    maxMm: 82,
    basePrice: 3,
    pricePerMm: 0.02,
    dropWeight: 10,
    primaryColor: '#69B84B',
    accentColor: '#3D7A2A',
    wingColor: '#A1DB83',
    description: 'Giơ hai càng kiếm trước ngực bất động rình mồi giữa lùm hoa.',
  },
  dom_dom_dem: {
    id: 'dom_dom_dem',
    name: 'Đom Đóm Đêm',
    rarity: 'common',
    habitat: 'water_edge',
    shapeKind: 'firefly',
    minMm: 11,
    maxMm: 19,
    basePrice: 3,
    pricePerMm: 0.06,
    dropWeight: 11,
    primaryColor: '#3B3635',
    accentColor: '#F6E85F',
    wingColor: '#6E6866',
    description: 'Phát sáng dịu nhẹ vàng chanh mỗi khi chập choạng ven hồ.',
  },
  canh_cam_ngoc: {
    id: 'canh_cam_ngoc',
    name: 'Bọ Cánh Cam Ngọc',
    rarity: 'common',
    habitat: 'rock',
    shapeKind: 'beetle',
    minMm: 18,
    maxMm: 34,
    basePrice: 3,
    pricePerMm: 0.04,
    dropWeight: 11,
    primaryColor: '#1E9B77',
    accentColor: '#7BE3B6',
    wingColor: '#2EC492',
    description: 'Lớp vỏ ánh kim xanh ngọc lấp lánh dưới nắng khi phơi mình trên đá.',
  },
  buom_phuong_xanh: {
    id: 'buom_phuong_xanh',
    name: 'Bướm Phượng Xanh',
    rarity: 'rare',
    habitat: 'flower',
    shapeKind: 'butterfly',
    minMm: 72,
    maxMm: 112,
    basePrice: 8,
    pricePerMm: 0.04,
    dropWeight: 5.5,
    primaryColor: '#1D334A',
    accentColor: '#6EE7F8',
    wingColor: '#2CB3E8',
    description: 'Loài bướm quý mang sắc xanh biếc óng ánh như bầu trời Thị Trấn Mây.',
  },
  ngai_mat_trang: {
    id: 'ngai_mat_trang',
    name: 'Ngài Mặt Trăng',
    rarity: 'rare',
    habitat: 'tree',
    shapeKind: 'moth',
    minMm: 78,
    maxMm: 120,
    basePrice: 9,
    pricePerMm: 0.04,
    dropWeight: 4.5,
    primaryColor: '#8AD48B',
    accentColor: '#D67EA6',
    wingColor: '#BCEF9C',
    description: 'Đôi cánh xanh ngọc lục bảo có đốm mắt tròn và đuôi dài thanh tao.',
  },
  ngai_vo_cay: {
    id: 'ngai_vo_cay',
    name: 'Ngài Vỏ Cây Ngọc',
    rarity: 'rare',
    habitat: 'tree',
    shapeKind: 'moth',
    minMm: 66,
    maxMm: 105,
    basePrice: 10,
    pricePerMm: 0.045,
    dropWeight: 4.0,
    primaryColor: '#5B493D',
    accentColor: '#E8A84C',
    wingColor: '#B89F82',
    description: 'Đậu yên trên thân cây sồi và thông, cánh ẩn vân vỏ gỗ điểm mắt cam quý hiếm.',
  },
  bo_te_giac: {
    id: 'bo_te_giac',
    name: 'Bọ Tê Giác',
    rarity: 'rare',
    habitat: 'tree',
    shapeKind: 'horned_beetle',
    minMm: 45,
    maxMm: 78,
    basePrice: 10,
    pricePerMm: 0.05,
    dropWeight: 4.2,
    primaryColor: '#5B3424',
    accentColor: '#8E5338',
    wingColor: '#482619',
    description: 'Chiếc sừng cong oai vệ trên đầu, thường bám trên những thân cây cổ thụ.',
  },
  bo_sung_huou_nui: {
    id: 'bo_sung_huou_nui',
    name: 'Bọ Sừng Hươu Núi',
    rarity: 'rare',
    habitat: 'tree',
    shapeKind: 'horned_beetle',
    minMm: 52,
    maxMm: 92,
    basePrice: 11,
    pricePerMm: 0.06,
    dropWeight: 3.4,
    primaryColor: '#2E2228',
    accentColor: '#D66742',
    wingColor: '#3E2B32',
    description: 'Đôi sừng nhánh uy dũng màu đồng đỏ chuyên bám hút nhựa thân cây cao.',
  },
  bo_kep_kim: {
    id: 'bo_kep_kim',
    name: 'Bọ Kẹp Kìm Hoàng Kim',
    rarity: 'rare',
    habitat: 'rock',
    shapeKind: 'horned_beetle',
    minMm: 48,
    maxMm: 85,
    basePrice: 11,
    pricePerMm: 0.06,
    dropWeight: 3.4,
    primaryColor: '#8A5A1A',
    accentColor: '#E0AC3F',
    wingColor: '#6C4312',
    description: 'Đôi hàm kìm ánh đồng vàng uy nghi, rất nhạy cảm với tiếng động.',
  },
  buom_hoang_de: {
    id: 'buom_hoang_de',
    name: 'Bướm Hoàng Đế',
    rarity: 'rare',
    habitat: 'flower',
    shapeKind: 'butterfly',
    minMm: 90,
    maxMm: 136,
    basePrice: 13,
    pricePerMm: 0.045,
    dropWeight: 2.6,
    primaryColor: '#2E1E4F',
    accentColor: '#FFD166',
    wingColor: '#8E5CE8',
    description: 'Nữ hoàng sắc tím ánh kim hiếm gặp nhất vùng hoa cỏ thị trấn.',
  },
};

export const INSECT_LIST: InsectSpeciesDefinition[] = [
  INSECT_CATALOG.buom_trang,
  INSECT_CATALOG.ong_mat_vang,
  INSECT_CATALOG.bo_rua_do,
  INSECT_CATALOG.chau_chau_dong,
  INSECT_CATALOG.bo_xit_xanh,
  INSECT_CATALOG.chuon_chuon_ot,
  INSECT_CATALOG.chuon_chuon_tre,
  INSECT_CATALOG.ve_sau,
  INSECT_CATALOG.ve_sau_kim,
  INSECT_CATALOG.bo_vo_si_cay,
  INSECT_CATALOG.buom_duoi_nhan,
  INSECT_CATALOG.bo_ngua_xanh,
  INSECT_CATALOG.dom_dom_dem,
  INSECT_CATALOG.canh_cam_ngoc,
  INSECT_CATALOG.buom_phuong_xanh,
  INSECT_CATALOG.ngai_mat_trang,
  INSECT_CATALOG.ngai_vo_cay,
  INSECT_CATALOG.bo_te_giac,
  INSECT_CATALOG.bo_sung_huou_nui,
  INSECT_CATALOG.bo_kep_kim,
  INSECT_CATALOG.buom_hoang_de,
];

export function computeInsectSellPrice(speciesId: InsectSpeciesId, lengthMm: number): number {
  const spec = INSECT_CATALOG[speciesId];
  if (!spec) return 4;
  return Math.max(4, Math.round(spec.basePrice + lengthMm * spec.pricePerMm));
}

export function rollInsectLengthMm(species: InsectSpeciesDefinition): number {
  const u = (Math.random() + Math.random()) * 0.5;
  return Math.round(species.minMm + u * (species.maxMm - species.minMm));
}

export function pickRandomInsectSpecies(habitat?: InsectHabitat): InsectSpeciesDefinition {
  const pool = habitat
    ? INSECT_LIST.filter((s) => s.habitat === habitat)
    : INSECT_LIST;
  const list = pool.length > 0 ? pool : INSECT_LIST;
  const totalWeight = list.reduce((sum, s) => sum + s.dropWeight, 0);
  let r = Math.random() * totalWeight;
  for (const s of list) {
    r -= s.dropWeight;
    if (r <= 0) return s;
  }
  return list[0];
}

export function createInitialInsectDex(): Partial<Record<InsectSpeciesId, InsectDexRecord>> {
  return {};
}

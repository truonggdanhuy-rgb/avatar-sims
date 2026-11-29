import React, {useMemo, useState} from 'react';
import {
  Backpack,
  Bug,
  CheckCircle2,
  Coins,
  Fish,
  Lock,
  ShoppingBag,
  Sparkles,
  Unlock,
  Waves,
  Wrench,
  X,
} from 'lucide-react';
import {
  ALL_FISH_CATALOG,
  computeFishSellPrice,
  getActiveRodId,
  getRodItemState,
  getRodRepairCost,
  ROD_LIST,
} from '../../data/fishingCatalog';
import {
  BUG_NET_LIST,
  computeInsectSellPrice,
  getActiveNetId,
  getNetItemState,
  getNetRepairCost,
  INSECT_CATALOG,
} from '../../data/insectCatalog';
import {
  BugNetId,
  BugNetState,
  CaughtFishItem,
  CaughtInsectItem,
  FishWaterType,
  FishingRodState,
  RodId,
} from '../../types/game';
import {
  FishIllustration,
  PhoenixRodIcon,
  SquirrelRodIcon,
  ToolRankBadge,
  WoodenRodIcon,
} from '../FishingIcons';
import {InsectIllustration, TennisNetIcon, WoodenNetIcon} from '../InsectIcons';

interface KoiShopModalProps {
  coins: number;
  fishingRod: FishingRodState;
  bugNet: BugNetState;
  fishBasket: CaughtFishItem[];
  insectBasket: CaughtInsectItem[];
  onBuyRod: (rodId: RodId) => void;
  onSelectRod: (rodId: RodId, toggleIfActive?: boolean) => void;
  onRepairRod: (rodId: RodId) => boolean;
  onBuyNet: (netId: BugNetId) => void;
  onSelectNet: (netId: BugNetId, toggleIfActive?: boolean) => void;
  onRepairNet: (netId: BugNetId) => boolean;
  onToggleFishLock: (fishId: string) => void;
  onSellFish: (fishId: string) => void;
  onSellAllUnlocked: (waterType?: FishWaterType) => void;
  onToggleInsectLock: (insectId: string) => void;
  onSellInsect: (insectId: string) => void;
  onSellAllUnlockedInsects: () => void;
  onOpenBagTools: () => void;
  onClose: () => void;
}

function RodShopIcon({rodId, className = 'w-11 h-11'}: {rodId: RodId; className?: string}) {
  if (rodId === 'phoenix') return <PhoenixRodIcon className={className} />;
  if (rodId === 'squirrel') return <SquirrelRodIcon className={className} />;
  return <WoodenRodIcon className={className} />;
}

function NetShopIcon({netId, className = 'w-11 h-11'}: {netId: BugNetId; className?: string}) {
  if (netId === 'tennis') return <TennisNetIcon className={className} />;
  return <WoodenNetIcon className={className} />;
}

export function KoiShopModal({
  coins,
  fishingRod,
  bugNet,
  fishBasket,
  insectBasket,
  onBuyRod,
  onSelectRod,
  onRepairRod,
  onBuyNet,
  onSelectNet,
  onRepairNet,
  onToggleFishLock,
  onSellFish,
  onSellAllUnlocked,
  onToggleInsectLock,
  onSellInsect,
  onSellAllUnlockedInsects,
  onOpenBagTools,
  onClose,
}: KoiShopModalProps) {
  const [tab, setTab] = useState<'shop' | 'sell'>('shop');
  const [shopFilter, setShopFilter] = useState<'all' | 'rods' | 'nets'>('all');
  const [sellCategory, setSellCategory] = useState<'fish' | 'insects'>('fish');

  const activeRodId = getActiveRodId(fishingRod);
  const activeNetId = getActiveNetId(bugNet);
  const totalSellCount = fishBasket.length + insectBasket.length;

  const ownedRodCount = ROD_LIST.filter((r) => getRodItemState(fishingRod, r.id).owned).length;
  const ownedNetCount = BUG_NET_LIST.filter((n) => getNetItemState(bugNet, n.id).owned).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-3">
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border-4 border-[#DFCA9F] bg-[#FFF8EB] shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between bg-gradient-to-r from-[#3D95AC] to-[#57B3C5] px-4 py-3 text-white sm:px-5 sm:py-3.5">
          <h2 className="text-lg font-black tracking-tight">Sạp Câu &amp; Vợt của Koi</h2>
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full text-xs font-black">
              <Coins className="w-3.5 h-3.5 text-[#FFE57F]" />
              {coins.toLocaleString('vi-VN')} Xu
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex shrink-0 gap-2 px-4 pt-3">
          <button
            onClick={() => setTab('shop')}
            className={`flex-1 py-2 rounded-2xl text-xs font-black transition flex items-center justify-center gap-1.5 ${
              tab === 'shop'
                ? 'bg-[#3D95AC] text-white shadow-sm'
                : 'bg-[#EFE3CA] text-[#6D5337] hover:bg-[#E4D3B2]'
            }`}>
            <ShoppingBag className="w-3.5 h-3.5" />
            Cửa Hàng ({ownedRodCount + ownedNetCount}/{ROD_LIST.length + BUG_NET_LIST.length})
          </button>
          <button
            onClick={() => setTab('sell')}
            className={`flex-1 py-2 rounded-2xl text-xs font-black transition flex items-center justify-center gap-1.5 ${
              tab === 'sell'
                ? 'bg-[#E28F33] text-white shadow-sm'
                : 'bg-[#EFE3CA] text-[#6D5337] hover:bg-[#E4D3B2]'
            }`}>
            <Coins className="w-3.5 h-3.5" />
            Thu Mua ({totalSellCount})
          </button>
        </div>

        {/* Body */}
        <div className="custom-scroll min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
          {tab === 'shop' ? (
            <>
              {/* Filter Bar */}
              <div className="grid grid-cols-3 gap-1.5 bg-[#EFE3CA] p-1 rounded-2xl border border-[#DFCCA8]">
                <button
                  type="button"
                  onClick={() => setShopFilter('all')}
                  className={`py-1.5 px-2 rounded-xl text-[11px] font-black transition ${
                    shopFilter === 'all'
                      ? 'bg-white text-[#3B2A1A] shadow-xs'
                      : 'text-[#6A5138] hover:bg-[#F7EFE0]'
                  }`}>
                  Tất Cả ({ROD_LIST.length + BUG_NET_LIST.length})
                </button>
                <button
                  type="button"
                  onClick={() => setShopFilter('rods')}
                  className={`py-1.5 px-2 rounded-xl text-[11px] font-black transition flex items-center justify-center gap-1 ${
                    shopFilter === 'rods'
                      ? 'bg-[#3D95AC] text-white shadow-xs'
                      : 'text-[#6A5138] hover:bg-[#F7EFE0]'
                  }`}>
                  <Fish className="w-3 h-3" />
                  Cần Câu ({ownedRodCount}/{ROD_LIST.length})
                </button>
                <button
                  type="button"
                  onClick={() => setShopFilter('nets')}
                  className={`py-1.5 px-2 rounded-xl text-[11px] font-black transition flex items-center justify-center gap-1 ${
                    shopFilter === 'nets'
                      ? 'bg-[#439A6C] text-white shadow-xs'
                      : 'text-[#6A5138] hover:bg-[#F7EFE0]'
                  }`}>
                  <Bug className="w-3 h-3" />
                  Vợt Bắt Bọ ({ownedNetCount}/{BUG_NET_LIST.length})
                </button>
              </div>

              {/* Independent Fishing Rods */}
              {(shopFilter === 'all' || shopFilter === 'rods') && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-black uppercase tracking-wide text-[#5B4530]">
                      Cần Câu Cá Độc Lập
                    </span>
                    <span className="text-[11px] font-bold text-[#8A7154]">
                      Xếp hạng B → A → S
                    </span>
                  </div>

                  {ROD_LIST.map((spec) => {
                    const item = getRodItemState(fishingRod, spec.id);
                    const isSelected = fishingRod.owned && activeRodId === spec.id;
                    const isEquipped = isSelected && fishingRod.equipped;
                    const isBroken = item.owned && item.durability <= 0;
                    const durPct = Math.round(
                      (item.durability / Math.max(1, item.maxDurability)) * 100,
                    );
                    const repairCost = getRodRepairCost(item.durability, item.maxDurability, spec.id);
                    const isPhoenix = spec.id === 'phoenix';
                    const isSquirrel = spec.id === 'squirrel';

                    return (
                      <div
                        key={spec.id}
                        className={`rounded-2xl border-2 p-3.5 space-y-2.5 shadow-xs transition ${
                          isPhoenix
                            ? 'bg-gradient-to-br from-[#FFF9F2] via-[#FFFDF8] to-[#FFF0E0] border-[#E78B48]'
                            : isSquirrel
                              ? 'bg-[#FFFDF8] border-[#DFB98A]'
                              : 'bg-[#FFFDF8] border-[#E4D3B4]'
                        }`}>
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-14 h-14 rounded-2xl border flex items-center justify-center shrink-0 ${
                                isPhoenix
                                  ? 'bg-gradient-to-br from-[#FFE5D9] to-[#FFF3CC] border-[#F4A261]'
                                  : isSquirrel
                                    ? 'bg-[#FBEEDC] border-[#EBCDA6]'
                                    : 'bg-[#E8F5F8] border-[#C2E2EB]'
                              }`}>
                              <RodShopIcon rodId={spec.id} className="w-11 h-11" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-sm font-black text-[#3B2A1A]">
                                  {spec.name}
                                </span>
                                <ToolRankBadge rank={spec.rank} />
                                {isEquipped && (
                                  <span className="px-2 py-0.5 rounded-full bg-[#2E7D55] text-white text-[10px] font-black">
                                    Đang cầm
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] font-semibold text-[#6F583E] mt-0.5 leading-snug">
                                {spec.description}
                              </p>
                            </div>
                          </div>

                          <span className="px-2.5 py-1 rounded-full bg-[#FFF2D2] border border-[#E7C878] text-xs font-black text-[#A86914] shrink-0">
                            {spec.price.toLocaleString('vi-VN')} Xu
                          </span>
                        </div>

                        {/* Stats Strip */}
                        <div className="grid grid-cols-3 gap-1.5 text-center">
                          <div className="rounded-xl bg-[#F7F0E2] px-2 py-1.5">
                            <div className="text-[10px] font-bold text-[#8A7154]">Độ bền</div>
                            <div className="text-xs font-black text-[#3B2A1A]">
                              {spec.maxDurability} lần
                            </div>
                          </div>
                          <div className="rounded-xl bg-[#F7F0E2] px-2 py-1.5">
                            <div className="text-[10px] font-bold text-[#8A7154]">Cá hiếm</div>
                            <div
                              className={`text-xs font-black ${
                                spec.rareBonusPct > 0 ? 'text-[#B84A14]' : 'text-[#6F583E]'
                              }`}>
                              {spec.rareBonusPct > 0 ? `+${spec.rareBonusPct}%` : 'Cơ bản'}
                            </div>
                          </div>
                          <div className="rounded-xl bg-[#F7F0E2] px-2 py-1.5">
                            <div className="text-[10px] font-bold text-[#8A7154]">Độ bền hao</div>
                            <div
                              className={`text-xs font-black ${
                                spec.durabilitySavePct > 0 ? 'text-[#2E7D55]' : 'text-[#6F583E]'
                              }`}>
                              {spec.durabilitySavePct > 0
                                ? `-${spec.durabilitySavePct}% hỏng`
                                : 'Chuẩn'}
                            </div>
                          </div>
                        </div>

                        {!item.owned ? (
                          <button
                            type="button"
                            onClick={() => onBuyRod(spec.id)}
                            disabled={coins < spec.price}
                            className={`w-full py-2.5 rounded-xl disabled:opacity-45 text-white text-xs font-black transition active:scale-98 flex items-center justify-center gap-1.5 ${
                              isPhoenix
                                ? 'bg-gradient-to-r from-[#C92A2A] via-[#E0531F] to-[#E68A1E] hover:brightness-105 shadow-sm'
                                : isSquirrel
                                  ? 'bg-[#B5693A] hover:bg-[#9A5530]'
                                  : 'bg-[#3D95AC] hover:bg-[#317F94]'
                            }`}>
                            {isPhoenix ? (
                              <Sparkles className="w-4 h-4" />
                            ) : (
                              <Coins className="w-4 h-4" />
                            )}
                            Mua {spec.name} ({spec.price.toLocaleString('vi-VN')} Xu)
                          </button>
                        ) : (
                          <div className="space-y-2 pt-0.5">
                            <div className="flex items-center justify-between text-xs font-extrabold">
                              <span className="inline-flex items-center gap-1 text-[#2E7D55]">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {isSelected ? 'Đang chọn sử dụng' : 'Đã sở hữu trong túi'}
                              </span>
                              <span
                                className={
                                  isBroken
                                    ? 'text-[#D64545] font-black'
                                    : durPct <= 30
                                      ? 'text-[#C8741D] font-black'
                                      : 'text-[#3B7C59]'
                                }>
                                Độ bền: {item.durability}/{item.maxDurability}
                              </span>
                            </div>

                            <div className="w-full h-2 bg-[#EAE0CE] rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  isBroken
                                    ? 'bg-[#E15252]'
                                    : durPct <= 30
                                      ? 'bg-[#EB9B38]'
                                      : 'bg-[#48A878]'
                                }`}
                                style={{width: `${durPct}%`}}
                              />
                            </div>

                            <div className="flex gap-2">
                              {item.durability < item.maxDurability && (
                                <button
                                  type="button"
                                  onClick={() => onRepairRod(spec.id)}
                                  disabled={coins < repairCost}
                                  className="px-3 py-2 rounded-xl bg-[#F4A63B] hover:bg-[#DF8E22] disabled:opacity-45 text-white text-xs font-black transition active:scale-98 flex items-center justify-center gap-1 shrink-0">
                                  <Wrench className="w-3.5 h-3.5" />
                                  Sửa ({repairCost} Xu)
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => onSelectRod(spec.id, true)}
                                className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition active:scale-98 ${
                                  isEquipped
                                    ? 'bg-[#D67C3A] hover:bg-[#BE692B] text-white'
                                    : isPhoenix
                                      ? 'bg-gradient-to-r from-[#C92A2A] to-[#E67E22] text-white'
                                      : 'bg-[#3D95AC] hover:bg-[#317F94] text-white'
                                }`}>
                                {isEquipped
                                  ? 'Cất Cần'
                                  : isSelected
                                    ? `Cầm ${spec.name}`
                                    : `Chọn & Cầm ${spec.name}`}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Independent Bug Nets */}
              {(shopFilter === 'all' || shopFilter === 'nets') && (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-black uppercase tracking-wide text-[#5B4530]">
                      Vợt Bắt Côn Trùng Độc Lập
                    </span>
                    <span className="text-[11px] font-bold text-[#8A7154]">
                      Xếp hạng B → A
                    </span>
                  </div>

                  {BUG_NET_LIST.map((spec) => {
                    const item = getNetItemState(bugNet, spec.id);
                    const isSelected = bugNet.owned && activeNetId === spec.id;
                    const isEquipped = isSelected && bugNet.equipped;
                    const isBroken = item.owned && item.durability <= 0;
                    const durPct = Math.round(
                      (item.durability / Math.max(1, item.maxDurability)) * 100,
                    );
                    const repairCost = getNetRepairCost(item.durability, item.maxDurability, spec.id);
                    const isTennis = spec.id === 'tennis';

                    return (
                      <div
                        key={spec.id}
                        className={`rounded-2xl border-2 p-3.5 space-y-2.5 shadow-xs transition ${
                          isTennis
                            ? 'bg-gradient-to-br from-[#F7FBFF] via-[#FFFDF8] to-[#EEF8FF] border-[#9CCDF2]'
                            : 'bg-[#FFFDF8] border-[#E4D3B4]'
                        }`}>
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-14 h-14 rounded-2xl border flex items-center justify-center shrink-0 ${
                                isTennis
                                  ? 'bg-[#E8F5FF] border-[#B4DDFB]'
                                  : 'bg-[#EBF7EE] border-[#C3E5CC]'
                              }`}>
                              <NetShopIcon netId={spec.id} className="w-11 h-11" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-sm font-black text-[#3B2A1A]">
                                  {spec.name}
                                </span>
                                <ToolRankBadge rank={spec.rank} />
                                {isEquipped && (
                                  <span className="px-2 py-0.5 rounded-full bg-[#2E7D55] text-white text-[10px] font-black">
                                    Đang cầm
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] font-semibold text-[#6F583E] mt-0.5 leading-snug">
                                {spec.description}
                              </p>
                            </div>
                          </div>

                          <span className="px-2.5 py-1 rounded-full bg-[#FFF2D2] border border-[#E7C878] text-xs font-black text-[#A86914] shrink-0">
                            {spec.price.toLocaleString('vi-VN')} Xu
                          </span>
                        </div>

                        {/* Stats Strip */}
                        <div className="grid grid-cols-3 gap-1.5 text-center">
                          <div className="rounded-xl bg-[#F2F5EC] px-2 py-1.5">
                            <div className="text-[10px] font-bold text-[#7A8268]">Độ bền</div>
                            <div className="text-xs font-black text-[#3B2A1A]">
                              {spec.maxDurability} lần
                            </div>
                          </div>
                          <div className="rounded-xl bg-[#F2F5EC] px-2 py-1.5">
                            <div className="text-[10px] font-bold text-[#7A8268]">Độ bền hao</div>
                            <div
                              className={`text-xs font-black ${
                                spec.durabilitySavePct > 0 ? 'text-[#2E7D55]' : 'text-[#6F583E]'
                              }`}>
                              {spec.durabilitySavePct > 0
                                ? `-${spec.durabilitySavePct}% hỏng`
                                : 'Chuẩn'}
                            </div>
                          </div>
                          <div className="rounded-xl bg-[#F2F5EC] px-2 py-1.5">
                            <div className="text-[10px] font-bold text-[#7A8268]">Thưởng bắt</div>
                            <div
                              className={`text-xs font-black ${
                                spec.catchBonusCoins > 0 ? 'text-[#C67B14]' : 'text-[#6F583E]'
                              }`}>
                              {spec.catchBonusCoins > 0
                                ? `+${spec.catchBonusCoins} Xu/con`
                                : 'Cơ bản'}
                            </div>
                          </div>
                        </div>

                        {!item.owned ? (
                          <button
                            type="button"
                            onClick={() => onBuyNet(spec.id)}
                            disabled={coins < spec.price}
                            className={`w-full py-2.5 rounded-xl disabled:opacity-45 text-white text-xs font-black transition active:scale-98 flex items-center justify-center gap-1.5 ${
                              isTennis
                                ? 'bg-[#2C7DC9] hover:bg-[#2367A8]'
                                : 'bg-[#439A6C] hover:bg-[#358059]'
                            }`}>
                            <Coins className="w-4 h-4" />
                            Mua {spec.name} ({spec.price.toLocaleString('vi-VN')} Xu)
                          </button>
                        ) : (
                          <div className="space-y-2 pt-0.5">
                            <div className="flex items-center justify-between text-xs font-extrabold">
                              <span className="inline-flex items-center gap-1 text-[#2E7D55]">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {isSelected ? 'Đang chọn sử dụng' : 'Đã sở hữu trong túi'}
                              </span>
                              <span
                                className={
                                  isBroken
                                    ? 'text-[#D64545] font-black'
                                    : durPct <= 30
                                      ? 'text-[#C8741D] font-black'
                                      : 'text-[#3B7C59]'
                                }>
                                Độ bền: {item.durability}/{item.maxDurability}
                              </span>
                            </div>

                            <div className="w-full h-2 bg-[#EAE0CE] rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  isBroken
                                    ? 'bg-[#E15252]'
                                    : durPct <= 30
                                      ? 'bg-[#EB9B38]'
                                      : 'bg-[#48A878]'
                                }`}
                                style={{width: `${durPct}%`}}
                              />
                            </div>

                            <div className="flex gap-2">
                              {item.durability < item.maxDurability && (
                                <button
                                  type="button"
                                  onClick={() => onRepairNet(spec.id)}
                                  disabled={coins < repairCost}
                                  className="px-3 py-2 rounded-xl bg-[#F4A63B] hover:bg-[#DF8E22] disabled:opacity-45 text-white text-xs font-black transition active:scale-98 flex items-center justify-center gap-1 shrink-0">
                                  <Wrench className="w-3.5 h-3.5" />
                                  Sửa ({repairCost} Xu)
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => onSelectNet(spec.id, true)}
                                className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition active:scale-98 ${
                                  isEquipped
                                    ? 'bg-[#D67C3A] hover:bg-[#BE692B] text-white'
                                    : isTennis
                                      ? 'bg-[#2C7DC9] hover:bg-[#2367A8] text-white'
                                      : 'bg-[#439A6C] hover:bg-[#358059] text-white'
                                }`}>
                                {isEquipped
                                  ? 'Cất Vợt'
                                  : isSelected
                                    ? `Cầm ${spec.name}`
                                    : `Chọn & Cầm ${spec.name}`}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={onOpenBagTools}
                className="w-full py-2.5 px-3 rounded-xl bg-[#EFE4CF] hover:bg-[#E3D3B4] text-[#4E3922] text-xs font-black transition flex items-center justify-center gap-1.5">
                <Backpack className="w-3.5 h-3.5" />
                Mở Túi Đồ &gt; Cần &amp; Vợt để đổi nhanh
              </button>
            </>
          ) : (
            <div className="space-y-3">
              {/* Switch between Bán Cá & Bán Côn Trùng */}
              <div className="grid grid-cols-2 gap-1.5 bg-[#EFE3CA] p-1 rounded-2xl border border-[#DFCCA8]">
                <button
                  onClick={() => setSellCategory('fish')}
                  className={`py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 ${
                    sellCategory === 'fish'
                      ? 'bg-[#3D95AC] text-white shadow-xs'
                      : 'text-[#6A5138] hover:bg-[#F7EFE0]'
                  }`}>
                  <Fish className="w-3.5 h-3.5" />
                  Bán Cá ({fishBasket.length})
                </button>
                <button
                  onClick={() => setSellCategory('insects')}
                  className={`py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 ${
                    sellCategory === 'insects'
                      ? 'bg-[#439A6C] text-white shadow-xs'
                      : 'text-[#6A5138] hover:bg-[#F7EFE0]'
                  }`}>
                  <Bug className="w-3.5 h-3.5" />
                  Bán Côn Trùng ({insectBasket.length})
                </button>
              </div>

              {sellCategory === 'fish' ? (
                <FishBasketPanel
                  fishBasket={fishBasket}
                  onToggleLock={onToggleFishLock}
                  onSellFish={onSellFish}
                  onSellAllUnlocked={onSellAllUnlocked}
                  compact
                />
              ) : (
                <BugBasketPanel
                  insectBasket={insectBasket}
                  onToggleLock={onToggleInsectLock}
                  onSellInsect={onSellInsect}
                  onSellAllUnlocked={onSellAllUnlockedInsects}
                  compact
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface FishBasketPanelProps {
  fishBasket: CaughtFishItem[];
  onToggleLock: (fishId: string) => void;
  onSellFish: (fishId: string) => void;
  onSellAllUnlocked: (waterType?: FishWaterType) => void;
  compact?: boolean;
}

function FishBasketPanel({
  fishBasket,
  onToggleLock,
  onSellFish,
  onSellAllUnlocked,
  compact = false,
}: FishBasketPanelProps) {
  const [waterTab, setWaterTab] = useState<FishWaterType>('river');

  const riverCount = useMemo(
    () => fishBasket.filter((f) => f.waterType === 'river').length,
    [fishBasket],
  );
  const seaCount = useMemo(
    () => fishBasket.filter((f) => f.waterType === 'sea').length,
    [fishBasket],
  );

  const activeFish = useMemo(
    () => fishBasket.filter((f) => f.waterType === waterTab),
    [fishBasket, waterTab],
  );

  const unlockedActiveFish = useMemo(
    () => activeFish.filter((f) => !f.locked),
    [activeFish],
  );

  const lockedCount = activeFish.length - unlockedActiveFish.length;

  const unlockedTotalValue = useMemo(
    () =>
      unlockedActiveFish.reduce(
        (sum, f) => sum + computeFishSellPrice(f.speciesId, f.weightKg),
        0,
      ),
    [unlockedActiveFish],
  );

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1.5 bg-[#E9DEC8] p-1 rounded-2xl border border-[#DACAA9]">
        <button
          onClick={() => setWaterTab('river')}
          className={`py-2 px-3 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5 ${
            waterTab === 'river'
              ? 'bg-[#3C95AD] text-white shadow-sm'
              : 'text-[#6A5138] hover:bg-[#F5EBDC]'
          }`}>
          <Waves className="w-3.5 h-3.5" />
          Cá Sông ({riverCount})
        </button>
        <button
          onClick={() => setWaterTab('sea')}
          className={`py-2 px-3 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5 ${
            waterTab === 'sea'
              ? 'bg-[#2C72A6] text-white shadow-sm'
              : 'text-[#6A5138] hover:bg-[#F5EBDC]'
          }`}>
          <Waves className="w-3.5 h-3.5" />
          Cá Biển ({seaCount})
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FFF8EB] border-2 border-[#E7D8BE] rounded-2xl px-3.5 py-2.5">
        <div className="text-xs font-bold text-[#6A4E31]">
          <div>
            Đang giữ <span className="font-black text-[#3A2715]">{activeFish.length}</span> con
            {lockedCount > 0 && (
              <span className="ml-1.5 text-[#B46326]">({lockedCount} đã khóa)</span>
            )}
          </div>
          <div className="text-[11px] font-semibold text-[#8A7154]">
            Sinh vật đã khóa sẽ được bảo vệ khỏi Bán / Bán tất cả
          </div>
        </div>

        <button
          onClick={() => onSellAllUnlocked(waterTab)}
          disabled={unlockedActiveFish.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E89B35] hover:bg-[#D68924] disabled:opacity-45 disabled:hover:bg-[#E89B35] text-white text-xs font-black shadow-sm transition active:scale-95">
          <Coins className="w-3.5 h-3.5" />
          Bán tất cả ({unlockedActiveFish.length}) · +{unlockedTotalValue} Xu
        </button>
      </div>

      {activeFish.length === 0 ? (
        <div className="bg-[#F9F2E4] border border-[#E5D6BC] rounded-2xl p-6 text-center text-xs font-bold text-[#8B7254]">
          {waterTab === 'sea'
            ? 'Bạn chưa có sinh vật biển nào. Hãy lên Khinh Khí Cầu trên Đồi Bắc để ra Đảo và câu ở bãi biển hoặc bến thuyền!'
            : 'Bạn chưa có cá sông nào để bán. Hãy trang bị cần câu trong Túi Đồ và thả cần ở Hồ Câu hoặc Hồ Cá Nông Trại!'}
        </div>
      ) : (
        <div
          className={`space-y-2 overflow-y-auto pr-1 ${
            compact ? 'max-h-64' : 'max-h-[340px]'
          }`}>
          {activeFish.map((item) => {
            const spec = ALL_FISH_CATALOG[item.speciesId];
            if (!spec) return null;
            const price = computeFishSellPrice(item.speciesId, item.weightKg);
            const isRare = spec.rarity === 'rare';

            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-2.5 rounded-2xl p-2.5 border-2 transition ${
                  item.locked
                    ? 'bg-[#FFF3DC] border-[#E4B86B]'
                    : isRare
                      ? 'bg-[#FAF2FF] border-[#D9BCF2]'
                      : 'bg-[#FFFDF8] border-[#E8DBC5]'
                }`}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                      isRare
                        ? 'bg-[#F1DEFF] border-[#D9B4F6]'
                        : 'bg-[#E8F5FA] border-[#C5E3EE]'
                    }`}>
                    <FishIllustration speciesId={item.speciesId} className="w-10 h-10" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-black text-[#3B2A1A] truncate">
                        {spec.name}
                      </span>
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          isRare
                            ? 'bg-[#8E44AD] text-white'
                            : 'bg-[#DDF0E4] text-[#2F6F49]'
                        }`}>
                        {isRare ? 'Hiếm' : 'Thường'}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[#6E563B] mt-0.5 flex items-center gap-2">
                      <span>Cân nặng: {item.weightKg.toFixed(2)} kg</span>
                      <span className="text-[#C47C1A] font-black">· {price} Xu</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => onToggleLock(item.id)}
                    title={item.locked ? 'Gỡ khóa' : 'Khóa để không bị bán nhầm'}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition active:scale-95 ${
                      item.locked
                        ? 'bg-[#D97D28] text-white border-[#B96215]'
                        : 'bg-[#F5EAD6] text-[#6B5135] border-[#DECAA6] hover:bg-[#EAD8BA]'
                    }`}>
                    {item.locked ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        Đã khóa
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5" />
                        Khóa
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => onSellFish(item.id)}
                    disabled={item.locked}
                    className="px-3 py-1.5 rounded-xl text-[11px] font-black bg-[#439A6C] hover:bg-[#358059] disabled:opacity-35 disabled:hover:bg-[#439A6C] text-white transition active:scale-95">
                    Bán
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface BugBasketPanelProps {
  insectBasket: CaughtInsectItem[];
  onToggleLock: (insectId: string) => void;
  onSellInsect: (insectId: string) => void;
  onSellAllUnlocked: () => void;
  compact?: boolean;
}

function BugBasketPanel({
  insectBasket,
  onToggleLock,
  onSellInsect,
  onSellAllUnlocked,
  compact = false,
}: BugBasketPanelProps) {
  const unlockedInsects = useMemo(
    () => insectBasket.filter((b) => !b.locked),
    [insectBasket],
  );

  const lockedCount = insectBasket.length - unlockedInsects.length;

  const unlockedTotalValue = useMemo(
    () =>
      unlockedInsects.reduce(
        (sum, b) => sum + computeInsectSellPrice(b.speciesId, b.lengthMm),
        0,
      ),
    [unlockedInsects],
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FFF8EB] border-2 border-[#E7D8BE] rounded-2xl px-3.5 py-2.5">
        <div className="text-xs font-bold text-[#6A4E31]">
          <div>
            Đang giữ <span className="font-black text-[#3A2715]">{insectBasket.length}</span> con
            {lockedCount > 0 && (
              <span className="ml-1.5 text-[#B46326]">({lockedCount} đã khóa)</span>
            )}
          </div>
          <div className="text-[11px] font-semibold text-[#8A7154]">
            Côn trùng đã khóa sẽ được bảo vệ khỏi Bán / Bán tất cả
          </div>
        </div>

        <button
          onClick={onSellAllUnlocked}
          disabled={unlockedInsects.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E89B35] hover:bg-[#D68924] disabled:opacity-45 disabled:hover:bg-[#E89B35] text-white text-xs font-black shadow-sm transition active:scale-95">
          <Coins className="w-3.5 h-3.5" />
          Bán tất cả ({unlockedInsects.length}) · +{unlockedTotalValue} Xu
        </button>
      </div>

      {insectBasket.length === 0 ? (
        <div className="bg-[#F9F2E4] border border-[#E5D6BC] rounded-2xl p-6 text-center text-xs font-bold text-[#8B7254]">
          Bạn chưa bắt được côn trùng nào. Hãy mua Vợt, bật Joystick và đi chậm rón rén gần các bụi hoa, gốc cây, tảng đá để bắt!
        </div>
      ) : (
        <div
          className={`space-y-2 overflow-y-auto pr-1 ${
            compact ? 'max-h-64' : 'max-h-[340px]'
          }`}>
          {insectBasket.map((item) => {
            const spec = INSECT_CATALOG[item.speciesId];
            if (!spec) return null;
            const price = computeInsectSellPrice(item.speciesId, item.lengthMm);
            const isRare = spec.rarity === 'rare';

            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-2.5 rounded-2xl p-2.5 border-2 transition ${
                  item.locked
                    ? 'bg-[#FFF3DC] border-[#E4B86B]'
                    : isRare
                      ? 'bg-[#FAF2FF] border-[#D9BCF2]'
                      : 'bg-[#FFFDF8] border-[#E8DBC5]'
                }`}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                      isRare
                        ? 'bg-[#F1DEFF] border-[#D9B4F6]'
                        : 'bg-[#E9F6EC] border-[#C5E4CE]'
                    }`}>
                    <InsectIllustration speciesId={item.speciesId} className="w-10 h-10" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-black text-[#3B2A1A] truncate">
                        {spec.name}
                      </span>
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          isRare
                            ? 'bg-[#8E44AD] text-white'
                            : 'bg-[#DDF0E4] text-[#2F6F49]'
                        }`}>
                        {isRare ? 'Hiếm' : 'Thường'}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[#6E563B] mt-0.5 flex items-center gap-2">
                      <span>Kích thước: {item.lengthMm} mm</span>
                      <span className="text-[#C47C1A] font-black">· {price} Xu</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => onToggleLock(item.id)}
                    title={item.locked ? 'Gỡ khóa' : 'Khóa để không bị bán nhầm'}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition active:scale-95 ${
                      item.locked
                        ? 'bg-[#D97D28] text-white border-[#B96215]'
                        : 'bg-[#F5EAD6] text-[#6B5135] border-[#DECAA6] hover:bg-[#EAD8BA]'
                    }`}>
                    {item.locked ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        Đã khóa
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5" />
                        Khóa
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => onSellInsect(item.id)}
                    disabled={item.locked}
                    className="px-3 py-1.5 rounded-xl text-[11px] font-black bg-[#439A6C] hover:bg-[#358059] disabled:opacity-35 disabled:hover:bg-[#439A6C] text-white transition active:scale-95">
                    Bán
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

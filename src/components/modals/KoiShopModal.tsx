import React, {useMemo, useState} from 'react';
import {
  Backpack,
  Bug,
  CheckCircle2,
  Coins,
  Fish,
  Lock,
  ShoppingBag,
  Unlock,
  Waves,
  X,
} from 'lucide-react';
import {
  ALL_FISH_CATALOG,
  computeFishSellPrice,
  SQUIRREL_ROD_PRICE,
  SQUIRREL_ROD_RARE_BONUS_PCT,
  WOODEN_ROD_MAX_DURABILITY,
  WOODEN_ROD_PRICE,
} from '../../data/fishingCatalog';
import {
  computeInsectSellPrice,
  INSECT_CATALOG,
  WOODEN_NET_MAX_DURABILITY,
  WOODEN_NET_PRICE,
} from '../../data/insectCatalog';
import {
  BugNetState,
  CaughtFishItem,
  CaughtInsectItem,
  FishWaterType,
  FishingRodState,
  RodSkinId,
} from '../../types/game';
import {FishIllustration, SquirrelRodIcon, WoodenRodIcon} from '../FishingIcons';
import {InsectIllustration, WoodenNetIcon} from '../InsectIcons';

interface KoiShopModalProps {
  coins: number;
  fishingRod: FishingRodState;
  bugNet: BugNetState;
  fishBasket: CaughtFishItem[];
  insectBasket: CaughtInsectItem[];
  onBuyRod: () => void;
  onBuySquirrelRod: () => void;
  onSetRodSkin: (skin: RodSkinId) => void;
  onBuyNet: () => void;
  onToggleFishLock: (fishId: string) => void;
  onSellFish: (fishId: string) => void;
  onSellAllUnlocked: (waterType?: FishWaterType) => void;
  onToggleInsectLock: (insectId: string) => void;
  onSellInsect: (insectId: string) => void;
  onSellAllUnlockedInsects: () => void;
  onOpenBagTools: () => void;
  onClose: () => void;
}

export function KoiShopModal({
  coins,
  fishingRod,
  bugNet,
  fishBasket,
  insectBasket,
  onBuyRod,
  onBuySquirrelRod,
  onSetRodSkin,
  onBuyNet,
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
  const [sellCategory, setSellCategory] = useState<'fish' | 'insects'>('fish');

  const isRodBroken = fishingRod.owned && fishingRod.durability <= 0;
  const rodDurPct = Math.round(
    (fishingRod.durability / Math.max(1, fishingRod.maxDurability)) * 100,
  );

  const isNetBroken = bugNet.owned && bugNet.durability <= 0;
  const netDurPct = Math.round(
    (bugNet.durability / Math.max(1, bugNet.maxDurability)) * 100,
  );

  const totalSellCount = fishBasket.length + insectBasket.length;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-3">
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border-4 border-[#DFCA9F] bg-[#FFF8EB] shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between bg-gradient-to-r from-[#3D95AC] to-[#57B3C5] px-4 py-3 text-white sm:px-5 sm:py-3.5">
          <h2 className="text-lg font-black tracking-tight">Sạp Câu &amp; Vợt của Koi</h2>
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full text-xs font-black">
              <Coins className="w-3.5 h-3.5 text-[#FFE57F]" />
              {coins} Xu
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
            Cửa Hàng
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
              {/* Wooden Rod Card */}
              <div className="bg-[#FFFDF8] rounded-2xl border-2 border-[#E4D3B4] p-4 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-[#E8F5F8] border border-[#C2E2EB] flex items-center justify-center shrink-0">
                      <WoodenRodIcon className="w-11 h-11" />
                    </div>
                    <div>
                      <div className="text-base font-black text-[#3B2A1A]">Cần Câu Gỗ</div>
                      <div className="text-xs font-semibold text-[#6F583E]">
                        Độ bền tối đa: {WOODEN_ROD_MAX_DURABILITY}
                      </div>
                      <div className="text-[11px] font-bold text-[#3C95AD] mt-0.5">
                        Dùng được ở Hồ Câu Thị Trấn &amp; Hồ Cá Nông Trại
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#FFF2D2] border border-[#E7C878] text-xs font-black text-[#A86914] shrink-0">
                    {WOODEN_ROD_PRICE} Xu
                  </span>
                </div>

                {!fishingRod.owned ? (
                  <button
                    onClick={onBuyRod}
                    disabled={coins < WOODEN_ROD_PRICE}
                    className="w-full py-2.5 rounded-xl bg-[#3D95AC] hover:bg-[#317F94] disabled:opacity-45 text-white text-sm font-black transition active:scale-98 flex items-center justify-center gap-2">
                    <Coins className="w-4 h-4" />
                    Mua Cần Câu Gỗ ({WOODEN_ROD_PRICE} Xu)
                  </button>
                ) : (
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="inline-flex items-center gap-1 text-[#2E7D55]">
                        <CheckCircle2 className="w-4 h-4" />
                        Đã sở hữu (trong Túi &gt; Cần &amp; Vợt)
                      </span>
                      <span
                        className={
                          isRodBroken
                            ? 'text-[#D64545] font-black'
                            : rodDurPct <= 30
                              ? 'text-[#C8741D] font-black'
                              : 'text-[#3B7C59]'
                        }>
                        Độ bền: {fishingRod.durability}/{fishingRod.maxDurability}
                      </span>
                    </div>

                    <div className="w-full h-2.5 bg-[#EAE0CE] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isRodBroken
                            ? 'bg-[#E15252]'
                            : rodDurPct <= 30
                              ? 'bg-[#EB9B38]'
                              : 'bg-[#48A878]'
                        }`}
                        style={{width: `${rodDurPct}%`}}
                      />
                    </div>

                    <button
                      onClick={onOpenBagTools}
                      className="w-full py-2.5 px-3 rounded-xl bg-[#EFE4CF] hover:bg-[#E3D3B4] text-[#4E3922] text-xs font-black transition flex items-center justify-center gap-1.5">
                      <Backpack className="w-3.5 h-3.5" />
                      Mở Túi &gt; Cần &amp; Vợt
                    </button>
                  </div>
                )}
              </div>

              {/* Squirrel Rod Skin Card */}
              <div className="bg-[#FFFDF8] rounded-2xl border-2 border-[#E9C9A4] p-4 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-[#FBEEDC] border border-[#EBCDA6] flex items-center justify-center shrink-0">
                      <SquirrelRodIcon className="w-11 h-11" />
                    </div>
                    <div>
                      <div className="text-base font-black text-[#3B2A1A]">Cần Câu Sóc Nhí</div>
                      <div className="text-xs font-semibold text-[#6F583E]">
                        Cần nâu sóc, phao hình chú sóc đáng yêu
                      </div>
                      <div className="text-[11px] font-bold text-[#B5651D] mt-0.5">
                        +{SQUIRREL_ROD_RARE_BONUS_PCT}% tỉ lệ câu được cá hiếm
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#FFF2D2] border border-[#E7C878] text-xs font-black text-[#A86914] shrink-0">
                    {SQUIRREL_ROD_PRICE} Xu
                  </span>
                </div>

                {!fishingRod.ownedSkins?.includes('squirrel') ? (
                  <button
                    onClick={onBuySquirrelRod}
                    disabled={coins < SQUIRREL_ROD_PRICE}
                    className="w-full py-2.5 rounded-xl bg-[#B5693A] hover:bg-[#9A5530] disabled:opacity-45 text-white text-sm font-black transition active:scale-98 flex items-center justify-center gap-2">
                    <Coins className="w-4 h-4" />
                    Mua Cần Câu Sóc Nhí ({SQUIRREL_ROD_PRICE} Xu)
                  </button>
                ) : (
                  <div className="space-y-2 pt-1">
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#2E7D55]">
                      <CheckCircle2 className="w-4 h-4" />
                      Đã sở hữu. Chọn skin đang dùng:
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {(['wooden', 'squirrel'] as RodSkinId[]).map((id) => (
                        <button
                          key={id}
                          onClick={() => onSetRodSkin(id)}
                          className={`py-2 rounded-xl text-xs font-black transition active:scale-98 ${
                            (fishingRod.skin ?? 'wooden') === id
                              ? 'bg-[#B5693A] text-white'
                              : 'bg-[#EFE4CF] text-[#4E3922] hover:bg-[#E3D3B4]'
                          }`}>
                          {id === 'wooden' ? 'Cần Gỗ' : 'Sóc Nhí'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Wooden Bug Net Card */}
              <div className="bg-[#FFFDF8] rounded-2xl border-2 border-[#E4D3B4] p-4 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-[#EBF7EE] border border-[#C3E5CC] flex items-center justify-center shrink-0">
                      <WoodenNetIcon className="w-11 h-11" />
                    </div>
                    <div>
                      <div className="text-base font-black text-[#3B2A1A]">Vợt Gỗ</div>
                      <div className="text-xs font-semibold text-[#6F583E]">
                        Độ bền tối đa: {WOODEN_NET_MAX_DURABILITY}
                      </div>
                      <div className="text-[11px] font-bold text-[#3C8A57] mt-0.5">
                        Dùng để rón rén bắt côn trùng trong Thị Trấn
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#FFF2D2] border border-[#E7C878] text-xs font-black text-[#A86914] shrink-0">
                    {WOODEN_NET_PRICE} Xu
                  </span>
                </div>

                {!bugNet.owned ? (
                  <button
                    onClick={onBuyNet}
                    disabled={coins < WOODEN_NET_PRICE}
                    className="w-full py-2.5 rounded-xl bg-[#439A6C] hover:bg-[#358059] disabled:opacity-45 text-white text-sm font-black transition active:scale-98 flex items-center justify-center gap-2">
                    <Coins className="w-4 h-4" />
                    Mua Vợt Gỗ ({WOODEN_NET_PRICE} Xu)
                  </button>
                ) : (
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="inline-flex items-center gap-1 text-[#2E7D55]">
                        <CheckCircle2 className="w-4 h-4" />
                        Đã sở hữu (trong Túi &gt; Cần &amp; Vợt)
                      </span>
                      <span
                        className={
                          isNetBroken
                            ? 'text-[#D64545] font-black'
                            : netDurPct <= 30
                              ? 'text-[#C8741D] font-black'
                              : 'text-[#3B7C59]'
                        }>
                        Độ bền: {bugNet.durability}/{bugNet.maxDurability}
                      </span>
                    </div>

                    <div className="w-full h-2.5 bg-[#EAE0CE] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isNetBroken
                            ? 'bg-[#E15252]'
                            : netDurPct <= 30
                              ? 'bg-[#EB9B38]'
                              : 'bg-[#48A878]'
                        }`}
                        style={{width: `${netDurPct}%`}}
                      />
                    </div>

                    <button
                      onClick={onOpenBagTools}
                      className="w-full py-2.5 px-3 rounded-xl bg-[#EFE4CF] hover:bg-[#E3D3B4] text-[#4E3922] text-xs font-black transition flex items-center justify-center gap-1.5">
                      <Backpack className="w-3.5 h-3.5" />
                      Mở Túi &gt; Cần &amp; Vợt
                    </button>
                  </div>
                )}
              </div>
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
          Bạn chưa bắt được côn trùng nào. Hãy mua Vợt Gỗ, bật Joystick và đi chậm rón rén gần các bụi hoa, gốc cây, tảng đá để bắt!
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


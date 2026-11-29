import React, {useEffect, useState} from 'react';
import {Check, Coins, RotateCcw, Sparkles, Store, X} from 'lucide-react';
import {
  SHOP_ITEMS,
  SHOP_SETS,
  applyFashionPatch,
  genderLabelVi,
  isShopEntryBlockedForSpecies,
} from '../../data/avatarCatalog';
import {AvatarConfig, ShopItem, ShopSet} from '../../types/game';
import {soundFX} from '../../utils/sound';
import {AvatarPreview3D} from '../AvatarPreview3D';
import {GarmentPreview} from '../GarmentPreview';

interface EthnicShopModalProps {
  avatar: AvatarConfig;
  coins: number;
  ownedIds: string[];
  onBuyItem: (item: ShopItem) => void;
  onBuySet: (set: ShopSet, finalPrice: number) => void;
  onEquipAvatar: (next: AvatarConfig) => void;
  onClose: () => void;
}

function isItemEquipped(avatar: AvatarConfig, item: ShopItem): boolean {
  const entries = Object.entries(item.patch) as [keyof AvatarConfig, unknown][];
  return entries.every(([k, v]) => avatar[k] === v);
}

function isSetEquipped(avatar: AvatarConfig, set: ShopSet): boolean {
  const entries = Object.entries(set.patch) as [keyof AvatarConfig, unknown][];
  return entries.every(([k, v]) => avatar[k] === v);
}

export const EthnicShopModal: React.FC<EthnicShopModalProps> = ({
  avatar,
  coins,
  ownedIds,
  onBuyItem,
  onBuySet,
  onEquipAvatar,
  onClose,
}) => {
  const [previewAvatar, setPreviewAvatar] = useState<AvatarConfig>(avatar);

  useEffect(() => {
    setPreviewAvatar(avatar);
  }, [avatar]);

  const ethnicItems = SHOP_ITEMS.filter((item) => item.ethnicShop);
  const ethnicSets = SHOP_SETS.filter((set) => set.ethnicShop);
  const isPreviewDirty = JSON.stringify(previewAvatar) !== JSON.stringify(avatar);

  const handleTry = (item: ShopItem) => {
    if (isShopEntryBlockedForSpecies(item, avatar.species)) return;
    soundFX.tap();
    setPreviewAvatar((prev) => applyFashionPatch(prev, item.patch, item.species));
  };

  const handleTrySet = (set: ShopSet) => {
    if (isShopEntryBlockedForSpecies(set, avatar.species)) return;
    soundFX.tap();
    setPreviewAvatar((prev) => applyFashionPatch(prev, set.patch, set.species));
  };

  const handleEquip = (item: ShopItem) => {
    if (isShopEntryBlockedForSpecies(item, avatar.species)) return;
    soundFX.sparkle();
    const next = applyFashionPatch(avatar, item.patch, item.species);
    onEquipAvatar(next);
    setPreviewAvatar(next);
  };

  const handleEquipSet = (set: ShopSet) => {
    if (isShopEntryBlockedForSpecies(set, avatar.species)) return;
    soundFX.sparkle();
    const next = applyFashionPatch(avatar, set.patch, set.species);
    onEquipAvatar(next);
    setPreviewAvatar(next);
  };

  const handleBuy = (item: ShopItem) => {
    if (isShopEntryBlockedForSpecies(item, avatar.species)) return;
    if (coins < item.price) {
      soundFX.tap();
      return;
    }
    soundFX.sparkle();
    onBuyItem(item);
  };

  const handleBuySetClick = (set: ShopSet, finalPrice: number) => {
    if (isShopEntryBlockedForSpecies(set, avatar.species)) return;
    if (coins < finalPrice) {
      soundFX.tap();
      return;
    }
    soundFX.sparkle();
    onBuySet(set, finalPrice);
  };

  return (
    <div
      className="phone-ui fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 p-1.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="anim-pop flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border-4 border-[#9C5C36] bg-[#FAF3E8] shadow-2xl md:h-[min(86dvh,650px)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#E5D5BE] bg-gradient-to-r from-[#F3E2CE] to-[#EED5B9] px-3.5 py-2 sm:px-4 sm:py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#A34B26] text-white shadow-xs">
              <Store className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-display text-sm font-bold text-[#4A2C1B] sm:text-base">
                Quầy Quần Áo Dân Tộc · Tầng 1 May Mall
              </h2>
              <p className="hidden truncate text-[11px] font-semibold text-[#7E5238] sm:block">
                Trang phục truyền thống Miền Tây · Khăn Rằn &amp; Dép Tổ Ong
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl border border-[#DFC7A5] bg-[#FFF8EB] px-2.5 py-1 text-xs font-bold tabular-nums text-[#6F4E37]">
              <Coins className="h-3.5 w-3.5 text-amber-500" />
              <span>{coins} Xu</span>
            </div>
            <button
              type="button"
              onClick={() => {
                soundFX.tap();
                onClose();
              }}
              aria-label="Đóng quầy quần áo dân tộc"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DFC3A1] text-[#4A2C1B] transition-transform active:scale-95"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden min-[520px]:flex-row">
          {/* Live 3D Fitting Preview */}
          <div className="relative flex h-38 shrink-0 flex-col items-center justify-center border-b border-[#E5D5BE] bg-gradient-to-b from-[#FFFDF9] to-[#F3E1D1] min-[520px]:h-full min-[520px]:w-[225px] min-[520px]:border-r min-[520px]:border-b-0 sm:w-[255px] md:w-[300px]">
            <AvatarPreview3D avatar={previewAvatar} className="h-full w-full" />
            <div
              className={`pointer-events-none absolute inset-x-2 bottom-1.5 flex items-center gap-2 sm:bottom-2 ${
                isPreviewDirty ? 'justify-between' : 'justify-center'
              }`}
            >
              <span className="rounded-lg bg-[#FFF8EB]/90 px-2 py-0.5 text-[10px] font-semibold text-[#6F4E37]">
                Kéo nhân vật để xoay 360°
              </span>
              {isPreviewDirty && (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.tap();
                    setPreviewAvatar(avatar);
                  }}
                  className="pointer-events-auto flex min-h-[28px] items-center gap-1 rounded-xl border border-[#DFC7A5] bg-[#FFF8EB]/95 px-2 text-[10px] font-bold text-[#6F4E37] shadow-xs transition-transform active:scale-95"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Hoàn tác</span>
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Catalog */}
          <div className="custom-scroll min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-3 text-[#4A3525] sm:p-4">
            <div className="flex items-start gap-2 rounded-2xl border border-[#E5C5A3] bg-[#FFF4E6] px-3 py-2 text-xs font-bold text-[#6D3B1D]">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#B8572D]" />
              <span>
                Ra mắt bộ sưu tập <b>Cậu Ba Miền Tây</b>: khăn rằn quấn trán Cáo Đỏ, áo bà ba khăn
                rằn, quần bà ba &amp; <b>dép tổ ong</b> huyền thoại!
              </span>
            </div>

            {/* Featured Full Sets */}
            {ethnicSets.map((set) => {
              const missingIds = set.itemIds.filter((id) => !ownedIds.includes(id));
              const ownedAll = missingIds.length === 0;
              const setBlocked = isShopEntryBlockedForSpecies(set, avatar.species);
              const equipped = isSetEquipped(avatar, set);
              const previewing = isSetEquipped(previewAvatar, set);
              const finalPrice = ownedAll
                ? 0
                : Math.max(
                    1,
                    Math.round((set.price * missingIds.length) / set.itemIds.length),
                  );
              const canAfford = coins >= finalPrice;

              const previewHair =
                SHOP_ITEMS.find((i) => set.itemIds.includes(i.id) && i.category === 'head') ?? null;
              const previewTop =
                SHOP_ITEMS.find((i) => set.itemIds.includes(i.id) && i.category === 'tops') ?? null;
              const previewBottom =
                SHOP_ITEMS.find((i) => set.itemIds.includes(i.id) && i.category === 'bottoms') ??
                null;
              const previewShoes =
                SHOP_ITEMS.find((i) => set.itemIds.includes(i.id) && i.category === 'shoes') ?? null;

              return (
                <div
                  key={set.id}
                  className={`rounded-2xl border-2 p-3.5 shadow-xs transition-colors ${
                    equipped
                      ? 'border-[#B8572D] bg-[#FFF5EF]'
                      : previewing
                        ? 'border-[#C59B6D] bg-[#FFFDF8]'
                        : 'border-[#DFC6A6] bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-[#B8572D] px-2 py-0.5 text-[10px] font-black text-white">
                          TRỌN BỘ TIẾT KIỆM
                        </span>
                        {set.species === 'fox' && (
                          <span className="rounded-md bg-[#E5F0FB] px-2 py-0.5 text-[10px] font-black text-[#2F6296]">
                            Nam · Cáo Đỏ
                          </span>
                        )}
                        <span className="font-display text-sm font-black text-[#4A2C1B] sm:text-base">
                          {set.name}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-semibold leading-snug text-[#7A593E]">
                        {set.subtitle}
                      </p>
                    </div>
                    {!ownedAll && (
                      <span className="rounded-xl border border-[#E7C878] bg-[#FFF2D2] px-2.5 py-1 text-xs font-black text-[#9A5D10] tabular-nums">
                        {finalPrice} Xu
                      </span>
                    )}
                  </div>

                  <div className="my-2.5 grid grid-cols-4 gap-2 rounded-xl border border-[#EFE2CF] bg-[#FAF4EA] p-2">
                    {[previewHair, previewTop, previewBottom, previewShoes]
                      .filter((x): x is ShopItem => Boolean(x))
                      .map((part) => (
                        <div key={part.id} className="flex flex-col items-center gap-1">
                          <GarmentPreview category={part.category} patch={part.patch} size={48} />
                          <span className="line-clamp-1 text-center text-[9.5px] font-bold text-[#6E4F37]">
                            {part.category === 'head'
                              ? 'Khăn Rằn'
                              : part.category === 'tops'
                                ? 'Áo Bà Ba'
                                : part.category === 'bottoms'
                                  ? 'Quần Bà Ba'
                                  : 'Dép Tổ Ong'}
                          </span>
                        </div>
                      ))}
                  </div>

                  {setBlocked ? (
                    <div className="flex min-h-[38px] items-center justify-center rounded-xl bg-[#E6DDD1] px-3 text-xs font-black text-[#8A7A6B]">
                      {genderLabelVi(setBlocked)}
                    </div>
                  ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleTrySet(set)}
                      className={`min-h-[38px] rounded-xl px-3.5 text-xs font-extrabold transition-colors active:scale-95 ${
                        previewing
                          ? 'bg-[#EADBC6] text-[#4A2C1B]'
                          : 'bg-[#F3E7D6] text-[#5B422E] hover:bg-[#EADBC6]'
                      }`}
                    >
                      Thử cả Set
                    </button>

                    {ownedAll ? (
                      <button
                        type="button"
                        onClick={() => handleEquipSet(set)}
                        className={`flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-black text-white transition-colors active:scale-95 ${
                          equipped
                            ? 'bg-[#B8572D]'
                            : 'bg-[#2E8C62] hover:bg-[#247350]'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{equipped ? 'Đang mặc cả Set' : 'Mặc cả Set'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => handleBuySetClick(set, finalPrice)}
                        className={`flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-black text-white transition-colors active:scale-95 ${
                          canAfford
                            ? 'bg-[#B8572D] hover:bg-[#9E451F]'
                            : 'cursor-not-allowed bg-[#D5C9BC] text-[#8A7D70]'
                        }`}
                      >
                        <Coins className="h-3.5 w-3.5" />
                        <span>
                          {missingIds.length < set.itemIds.length
                            ? `Mua phần thiếu · ${finalPrice} Xu`
                            : `Mua trọn bộ · ${finalPrice} Xu`}
                        </span>
                      </button>
                    )}
                  </div>
                  )}
                </div>
              );
            })}

            {/* Individual Pieces */}
            <div>
              <div className="mb-2 text-xs font-black tracking-wide text-[#7E5238] uppercase">
                Mua lẻ từng món ({ethnicItems.length} món)
              </div>
              <div className="grid grid-cols-1 gap-2.5 pb-2 sm:grid-cols-2">
                {ethnicItems.map((item) => {
                  const owned = ownedIds.includes(item.id);
                  const equipped = isItemEquipped(avatar, item);
                  const canAfford = coins >= item.price;
                  const itemBlocked = isShopEntryBlockedForSpecies(item, avatar.species);

                  const itemSubLabel =
                    item.category === 'head'
                      ? 'Khăn rằn quấn trán (Cáo Đỏ · Nam)'
                      : item.category === 'tops'
                        ? 'Áo bà ba kèm khăn rằn'
                        : item.category === 'bottoms'
                          ? 'Quần bà ba truyền thống'
                          : 'Dép tổ ong Việt Nam';

                  return (
                    <div
                      key={item.id}
                      className={`flex flex-col justify-between rounded-2xl border p-3 transition-colors ${
                        equipped
                          ? 'border-[#B8572D] bg-[#FFF5EF]'
                          : 'border-[#E0CEB6] bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#EFE2CF] bg-[#FAF4EA] p-1">
                          <GarmentPreview category={item.category} patch={item.patch} size={56} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-black text-[#4A2C1B]">{item.name}</div>
                          <div className="mt-0.5 text-[10.5px] font-semibold leading-snug text-[#7A6048]">
                            {itemSubLabel}
                          </div>
                          {!owned && (
                            <div className="mt-1 inline-flex items-center gap-1 rounded-lg bg-[#FFF2D2] px-2 py-0.5 text-[10.5px] font-black text-[#9A5D10] tabular-nums">
                              <Coins className="h-3 w-3" />
                              <span>{item.price} Xu</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {itemBlocked ? (
                        <div className="mt-2.5 flex min-h-[34px] items-center justify-center rounded-xl bg-[#E6DDD1] px-2 text-[11px] font-black text-[#8A7A6B]">
                          {genderLabelVi(itemBlocked)}
                        </div>
                      ) : (
                      <div className="mt-2.5 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleTry(item)}
                          className="min-h-[34px] rounded-xl bg-[#F3E7D6] px-3 text-[11px] font-extrabold text-[#5B422E] transition hover:bg-[#EADBC6] active:scale-95"
                        >
                          Thử
                        </button>
                        {owned ? (
                          <button
                            type="button"
                            onClick={() => handleEquip(item)}
                            className={`flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-xl px-3 text-[11px] font-black text-white transition active:scale-95 ${
                              equipped
                                ? 'bg-[#B8572D]'
                                : 'bg-[#2E8C62] hover:bg-[#247350]'
                            }`}
                          >
                            <Check className="h-3 w-3" />
                            <span>{equipped ? 'Đang mặc' : 'Mặc'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => handleBuy(item)}
                            className={`flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-xl px-3 text-[11px] font-black text-white transition active:scale-95 ${
                              canAfford
                                ? 'bg-[#B8572D] hover:bg-[#9E451F]'
                                : 'cursor-not-allowed bg-[#D5C9BC] text-[#8A7D70]'
                            }`}
                          >
                            <Coins className="h-3 w-3" />
                            <span>Mua · {item.price} Xu</span>
                          </button>
                        )}
                      </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

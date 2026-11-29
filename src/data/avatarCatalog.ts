import {
  AccessoryStyle,
  AvatarConfig,
  AvatarPreset,
  BackpackStyle,
  BottomStyle,
  CharacterSpecies,
  EyeStyle,
  ExpressionStyle,
  HeadItemStyle,
  ShoeStyle,
  ShopCategory,
  ShopItem,
  ShopSet,
  TopStyle,
} from '../types/game';
import {HDDOLL_SHOP_ITEMS} from './hddollCatalog';

export const DEFAULT_AVATAR: AvatarConfig = {
  name: 'Thỏ Xinh',
  species: 'bunny',
  furColor: '#D7DCE6',
  skinTone: '#D7DCE6',
  eyeStyle: 'bunny_default',
  eyeColor: '#7E49B3',
  expression: 'bunny_sweet',
  blush: true,
  top: 'judy_uniform',
  topColor: '#2B83C6',
  bottom: 'judy_pants',
  bottomColor: '#1E3C72',
  shoes: 'judy_boots',
  shoeColor: '#25262E',
  headItem: 'none',
  headItemColor: '#E57A6B',
  accessory: 'none',
  accessoryColor: '#4A3628',
  backpack: 'none',
  backpackColor: '#5CC4DF',
  handheld: 'none',
  handheldColor: '#E8B84B',
};

export const TINA_AVATAR: AvatarConfig = {
  name: 'Tina',
  species: 'bunny',
  furColor: '#E3E5EE',
  skinTone: '#E3E5EE',
  eyeStyle: 'bunny_sparkle',
  eyeColor: '#8B4FB8',
  expression: 'bunny_sparkle',
  blush: true,
  top: 'sailor_blouse',
  topColor: '#E86F82',
  bottom: 'midi_skirt',
  bottomColor: '#F4EDE2',
  shoes: 'mary_janes',
  shoeColor: '#5C3A31',
  headItem: 'ribbon_bow_girl',
  headItemColor: '#E86F82',
  accessory: 'glasses_girl',
  accessoryColor: '#5E4638',
  handheld: 'none',
  handheldColor: '#F4A261',
};

export const BOB_AVATAR: AvatarConfig = {
  name: 'Bob',
  species: 'fox',
  furColor: '#E06B28',
  skinTone: '#E06B28',
  eyeStyle: 'fox_default',
  eyeColor: '#3E8C4F',
  expression: 'fox_smirk',
  blush: false,
  top: 'cardigan_vest',
  topColor: '#5C8A72',
  bottom: 'wide_trousers',
  bottomColor: '#3B4D63',
  shoes: 'boots',
  shoeColor: '#5C3D2E',
  headItem: 'none',
  headItemColor: '#5C8A72',
  accessory: 'none',
  accessoryColor: '#4A3628',
  handheld: 'none',
  handheldColor: '#E8B84B',
};

export const KOI_AVATAR: AvatarConfig = {
  name: 'Koi',
  species: 'fox',
  furColor: '#D6652A',
  skinTone: '#D6652A',
  eyeStyle: 'fox_sparkle',
  eyeColor: '#2F7D57',
  expression: 'fox_sparkle',
  blush: true,
  top: 'knit_sweater',
  topColor: '#3E7B8C',
  bottom: 'wide_trousers',
  bottomColor: '#2D3846',
  shoes: 'loafers',
  shoeColor: '#5E3F2E',
  headItem: 'none',
  headItemColor: '#3E7B8C',
  accessory: 'none',
  accessoryColor: '#4A3628',
  handheld: 'none',
  handheldColor: '#E8B84B',
};

export const IVAN_AVATAR: AvatarConfig = {
  name: 'Ivan',
  species: 'fox',
  furColor: '#CC5E24',
  skinTone: '#CC5E24',
  eyeStyle: 'fox_cool',
  eyeColor: '#38BDF8',
  expression: 'fox_cool',
  blush: false,
  top: 'cardigan_vest',
  topColor: '#4F9C8F',
  bottom: 'wide_trousers',
  bottomColor: '#374252',
  shoes: 'loafers',
  shoeColor: '#5C3A28',
  headItem: 'none',
  headItemColor: '#4F9C8F',
  accessory: 'none',
  accessoryColor: '#4A3628',
  handheld: 'none',
  handheldColor: '#E8B84B',
};

export const SHIP_AVATAR: AvatarConfig = {
  name: 'Ship',
  species: 'fox',
  furColor: '#DF7432',
  skinTone: '#DF7432',
  eyeStyle: 'fox_wink',
  eyeColor: '#2D6F5E',
  expression: 'fox_wink',
  blush: false,
  top: 'sailor_blouse',
  topColor: '#3772A8',
  bottom: 'wide_trousers',
  bottomColor: '#F3EAD8',
  shoes: 'loafers',
  shoeColor: '#69432B',
  headItem: 'beret_boy',
  headItemColor: '#2A5985',
  accessory: 'none',
  accessoryColor: '#4A3628',
  handheld: 'none',
  handheldColor: '#E8B84B',
};

export const TUN_AVATAR: AvatarConfig = {
  name: 'Tun',
  species: 'fox',
  furColor: '#E36B2C',
  skinTone: '#E36B2C',
  eyeStyle: 'fox_cool',
  eyeColor: '#3E8C4F',
  expression: 'fox_cool',
  blush: false,
  top: 'cardigan_vest',
  topColor: '#3A82B8',
  bottom: 'wide_trousers',
  bottomColor: '#2B3545',
  shoes: 'sneakers',
  shoeColor: '#F3F6FA',
  headItem: 'cap_boy',
  headItemColor: '#3A82B8',
  accessory: 'none',
  accessoryColor: '#4A3628',
  handheld: 'none',
  handheldColor: '#E8B84B',
};

export const JOYBOY_AVATAR: AvatarConfig = {
  name: 'Joyboy',
  species: 'fox',
  furColor: '#E8772E',
  skinTone: '#E8772E',
  eyeStyle: 'fox_sparkle',
  eyeColor: '#2E7D4F',
  expression: 'fox_sparkle',
  blush: true,
  top: 'sport_raglan',
  topColor: '#2E86DE',
  bottom: 'cargo_shorts',
  bottomColor: '#3B4859',
  shoes: 'sneakers',
  shoeColor: '#F39C3D',
  headItem: 'cap_boy',
  headItemColor: '#F59E0B',
  accessory: 'none',
  accessoryColor: '#4A3628',
  backpack: 'none',
  backpackColor: '#F59E0B',
  handheld: 'none',
  handheldColor: '#E8B84B',
};

export const ANNA_AVATAR: AvatarConfig = {
  name: 'Anna',
  species: 'bunny',
  furColor: '#DCE0E9',
  skinTone: '#DCE0E9',
  eyeStyle: 'bunny_default',
  eyeColor: '#7E49B3',
  expression: 'bunny_sweet',
  blush: true,
  top: 'academy_blazer',
  topColor: '#2B5B84',
  bottom: 'a_line_skirt',
  bottomColor: '#FFFDF8',
  shoes: 'mary_janes',
  shoeColor: '#F472B6',
  headItem: 'none',
  headItemColor: '#72503D',
  accessory: 'none',
  accessoryColor: '#4A3628',
  backpack: 'student_bag_brown',
  backpackColor: '#FBBF24',
  handheld: 'none',
  handheldColor: '#E8B84B',
};

export const CAU_BA_MIEN_TAY_AVATAR: AvatarConfig = {
  name: 'Cậu Ba',
  species: 'fox',
  furColor: '#D96426',
  skinTone: '#D96426',
  eyeStyle: 'fox_default',
  eyeColor: '#3E8C4F',
  expression: 'fox_smirk',
  blush: true,
  top: 'ao_ba_ba_khan_ran',
  topColor: '#C46A32',
  bottom: 'quan_ba_ba',
  bottomColor: '#C46A32',
  shoes: 'dep_to_ong',
  shoeColor: '#F4EEDB',
  headItem: 'khan_ran_boy',
  headItemColor: '#232428',
  accessory: 'none',
  accessoryColor: '#4A3628',
  backpack: 'none',
  backpackColor: '#E5BE8A',
  handheld: 'none',
  handheldColor: '#E8B84B',
};

export const FASHION_CATEGORIES: {key: ShopCategory; label: string}[] = [
  {key: 'tops', label: 'Áo'},
  {key: 'bottoms', label: 'Quần'},
  {key: 'face', label: 'Biểu cảm'},
  {key: 'head', label: 'Mũ & Băng Đô'},
  {key: 'accessories', label: 'Phụ kiện'},
  {key: 'backpacks', label: 'Balo & Túi'},
  {key: 'shoes', label: 'Giày'},
  {key: 'handheld', label: 'Cầm tay'},
];

export const STARTER_OWNED_IDS = [
  'top_judy_uniform',
  'bot_judy_pants',
  'shoe_judy_boots',
  'face_bunny_default',
  'top_nick_shirt',
  'bot_nick_pants',
  'shoe_nick_paws',
  'face_fox_default',
];

export interface StarterCharacterOption {
  id: 'boy' | 'girl';
  species: 'fox' | 'bunny';
  genderLabel: 'Nam' | 'Nữ';
  title: string;
  subtitle: string;
  defaultName: string;
  avatar: AvatarConfig;
  unlockItemIds: string[];
}

export const STARTER_CHARACTER_OPTIONS: StarterCharacterOption[] = [
  {
    id: 'girl',
    species: 'bunny',
    genderLabel: 'Nữ',
    title: 'Thỏ Xinh (Nữ)',
    subtitle: 'Đất nặn Judy Hopps · Đồng phục Cảnh Sát Xanh & Giáp Đen',
    defaultName: 'Thỏ Xinh',
    avatar: {
      name: 'Thỏ Xinh',
      species: 'bunny',
      furColor: '#D7DCE6',
      skinTone: '#D7DCE6',
      eyeStyle: 'bunny_default',
      eyeColor: '#7E49B3',
      expression: 'bunny_sweet',
      blush: true,
      top: 'judy_uniform',
      topColor: '#2B83C6',
      bottom: 'judy_pants',
      bottomColor: '#1E3C72',
      shoes: 'judy_boots',
      shoeColor: '#25262E',
      headItem: 'none',
      headItemColor: '#E57A6B',
      accessory: 'none',
      accessoryColor: '#4A3628',
      backpack: 'none',
      backpackColor: '#5CC4DF',
      handheld: 'none',
      handheldColor: '#E8B84B',
    },
    unlockItemIds: [
      'face_bunny_default',
      'top_judy_uniform',
      'bot_judy_pants',
      'shoe_judy_boots',
    ],
  },
  {
    id: 'boy',
    species: 'fox',
    genderLabel: 'Nam',
    title: 'Cáo Đỏ (Nam)',
    subtitle: 'Đất nặn Nick Wilde · Áo Sơ Mi Xanh Bơ, Cà Vạt Kẻ & Quần Kaki',
    defaultName: 'Cáo Đỏ',
    avatar: {
      name: 'Cáo Đỏ',
      species: 'fox',
      furColor: '#E06B28',
      skinTone: '#E06B28',
      eyeStyle: 'fox_default',
      eyeColor: '#3E8C4F',
      expression: 'fox_smirk',
      blush: false,
      top: 'nick_shirt',
      topColor: '#98CF58',
      bottom: 'nick_pants',
      bottomColor: '#B58D67',
      shoes: 'nick_paws',
      shoeColor: '#7B3C22',
      headItem: 'none',
      headItemColor: '#4B86B4',
      accessory: 'none',
      accessoryColor: '#4A3628',
      backpack: 'none',
      backpackColor: '#5CC4DF',
      handheld: 'none',
      handheldColor: '#E8B84B',
    },
    unlockItemIds: [
      'face_fox_default',
      'top_nick_shirt',
      'bot_nick_pants',
      'shoe_nick_paws',
    ],
  },
];

export const SHOP_ITEMS: ShopItem[] = [
  // ========== 1. ÁO ==========
  {
    id: 'top_judy_uniform',
    category: 'tops',
    species: 'bunny',
    name: 'Áo Cảnh Sát Thỏ Xinh',
    price: 150,
    patch: {top: 'judy_uniform', topColor: '#2B83C6'},
  },
  {
    id: 'top_nick_shirt',
    category: 'tops',
    species: 'fox',
    name: 'Sơ Mi Cà Vạt Cáo Đỏ',
    price: 150,
    patch: {top: 'nick_shirt', topColor: '#98CF58'},
  },
  {
    id: 'top_vest_coral',
    category: 'tops',
    name: 'Áo Gilet Đỏ San Hô',
    price: 95,
    patch: {top: 'cardigan_vest', topColor: '#E57A6B'},
  },
  {
    id: 'top_office_male',
    category: 'tops',
    name: 'Áo công sở nam',
    price: 165,
    patch: {top: 'office_male', topColor: '#FFFFFF'},
  },
  {
    id: 'top_office_female',
    category: 'tops',
    name: 'Áo công sở nữ',
    price: 165,
    patch: {top: 'office_female', topColor: '#FFFFFF'},
  },
  {
    id: 'top_hoodie_sky',
    category: 'tops',
    name: 'Áo Hoodie Xanh Trời',
    price: 165,
    patch: {top: 'hoodie', topColor: '#5B9BD5'},
  },
  {
    id: 'top_sweater_butter',
    category: 'tops',
    name: 'Áo Len Vàng Bơ',
    price: 140,
    patch: {top: 'knit_sweater', topColor: '#E8B84B'},
  },
  {
    id: 'top_sailor_plum',
    category: 'tops',
    name: 'Áo Thủy Thủ Tím Mận',
    price: 220,
    patch: {top: 'sailor_blouse', topColor: '#84598A'},
  },
  {
    id: 'top_hoodie_sakura',
    category: 'tops',
    name: 'Áo Hoodie Hồng Đào',
    price: 185,
    patch: {top: 'hoodie', topColor: '#EE8FA3'},
  },
  {
    id: 'top_casual_shirt_white',
    category: 'tops',
    name: 'Áo Sơ Mi Trắng Cộc Tay',
    price: 120,
    patch: {top: 'casual_shirt', topColor: '#FFFFFF'},
  },
  {
    id: 'top_star_sweater_cream',
    category: 'tops',
    name: 'Áo Len Ngôi Sao Kem',
    price: 155,
    patch: {top: 'star_sweater', topColor: '#F4E9D6'},
  },
  {
    id: 'top_varsity_black',
    category: 'tops',
    name: 'Áo Khoác Bóng Chày B',
    price: 215,
    patch: {top: 'varsity_jacket', topColor: '#2E333E'},
  },
  {
    id: 'top_raglan_clover',
    category: 'tops',
    name: 'Áo Thun Raglan Cỏ 4 Lá',
    price: 135,
    patch: {top: 'raglan_clover', topColor: '#6E8F64'},
  },
  {
    id: 'top_ribbon_blouse_red',
    category: 'tops',
    name: 'Áo Sơ Mi Nơ Đỏ',
    price: 155,
    patch: {top: 'ribbon_blouse', topColor: '#D94B5A'},
  },
  {
    id: 'top_cardigan_sakura',
    category: 'tops',
    name: 'Áo Cardigan Hồng Phấn',
    price: 145,
    patch: {top: 'cardigan_vest', topColor: '#F5A6B4'},
  },
  {
    id: 'top_sailor_navy',
    category: 'tops',
    name: 'Áo Thủy Thủ Xanh Navy',
    price: 210,
    patch: {top: 'sailor_blouse', topColor: '#374C70'},
  },
  {
    id: 'top_pinafore_sunny',
    category: 'tops',
    name: 'Váy Yếm Vàng Nắng',
    price: 225,
    patch: {top: 'pinafore_dress', topColor: '#F2C14E'},
  },
  {
    id: 'top_bunny_hoodie_lavender',
    category: 'tops',
    name: 'Áo Hoodie Thỏ Pastel',
    price: 230,
    patch: {top: 'bunny_hoodie', topColor: '#B79CE8'},
  },
  {
    id: 'top_sport_raglan_blue',
    category: 'tops',
    name: 'Áo Thể Thao Ngôi Sao',
    price: 145,
    patch: {top: 'sport_raglan', topColor: '#638BE0'},
  },
  {
    id: 'top_safari_beige',
    category: 'tops',
    name: 'Áo Sơ Mi Dã Ngoại',
    price: 150,
    patch: {top: 'safari_shirt', topColor: '#DEC49F'},
  },
  {
    id: 'top_parka_sakura',
    category: 'tops',
    name: 'Áo Khoác Parka Hồng Phấn',
    price: 245,
    patch: {top: 'zip_parka', topColor: '#F2A4B6'},
  },
  {
    id: 'top_parka_moss',
    category: 'tops',
    name: 'Áo Khoác Parka Xanh Rêu',
    price: 245,
    patch: {top: 'zip_parka', topColor: '#7A9763'},
  },
  {
    id: 'top_parka_charcoal',
    category: 'tops',
    name: 'Áo Khoác Parka Xám Than',
    price: 245,
    patch: {top: 'zip_parka', topColor: '#4B484D'},
  },
  {
    id: 'top_panda_pajama_pink',
    category: 'tops',
    name: 'Áo Pyjama Gấu Trúc Hồng',
    price: 195,
    patch: {top: 'panda_pajama', topColor: '#F788C2'},
  },
  {
    id: 'top_panda_pajama_blue',
    category: 'tops',
    name: 'Áo Pyjama Gấu Trúc Xanh',
    price: 195,
    patch: {top: 'panda_pajama', topColor: '#6EAFF2'},
  },
  {
    id: 'top_denim_overalls',
    category: 'tops',
    name: 'Bộ Yếm Jean Cổ Điển',
    price: 280,
    patch: {
      top: 'denim_overalls',
      topColor: '#364A72',
      bottom: 'overalls_pants',
      bottomColor: '#364A72',
    },
  },
  {
    id: 'top_puffer_red',
    category: 'tops',
    name: 'Áo Phao Mùa Đông Đỏ',
    price: 260,
    patch: {top: 'puffer_jacket', topColor: '#E03B3B'},
  },
  {
    id: 'top_coin_tunic_red',
    category: 'tops',
    name: 'Áo Dài Đồng Xu Đỏ Tết',
    price: 310,
    patch: {top: 'coin_tunic', topColor: '#DF3026'},
  },
  {
    id: 'top_coin_tunic_blue',
    category: 'tops',
    name: 'Áo Dài Đồng Xu Xanh Lam',
    price: 310,
    patch: {top: 'coin_tunic', topColor: '#2564D0'},
  },
  {
    id: 'top_ao_dai_lotus_pink',
    category: 'tops',
    name: 'Áo Dài Lụa Hoa Sen Hồng',
    price: 325,
    patch: {top: 'ao_dai_lotus', topColor: '#EE8EA6'},
  },
  {
    id: 'top_ao_dai_lotus_mint',
    category: 'tops',
    name: 'Áo Dài Lụa Hoa Sen Ngọc',
    price: 325,
    patch: {top: 'ao_dai_lotus', topColor: '#56B9A6'},
  },
  {
    id: 'top_ao_dai_peach_gold',
    category: 'tops',
    name: 'Áo Dài Gấm Hoa Đào Vàng',
    price: 335,
    patch: {top: 'ao_dai_peach', topColor: '#E8A838'},
  },
  {
    id: 'top_ao_dai_peach_coral',
    category: 'tops',
    name: 'Áo Dài Hoa Đào Đỏ Son',
    price: 335,
    patch: {top: 'ao_dai_peach', topColor: '#D9434F'},
  },
  {
    id: 'top_ao_dai_white_pure',
    category: 'tops',
    name: 'Áo Dài Trắng Tinh Khôi',
    price: 295,
    patch: {top: 'ao_dai_white', topColor: '#FDFBF7'},
  },
  {
    id: 'top_ao_dai_nam_navy',
    category: 'tops',
    name: 'Áo Dài Gấm Nam Xanh Than',
    price: 320,
    patch: {top: 'ao_dai_nam', topColor: '#25426B'},
  },
  {
    id: 'top_ao_dai_nam_red',
    category: 'tops',
    name: 'Áo Dài Gấm Nam Đỏ Đô',
    price: 320,
    patch: {top: 'ao_dai_nam', topColor: '#9E2A2B'},
  },
  {
    id: 'top_lolita_sakura',
    category: 'tops',
    name: 'Váy Công Chúa Ren Hồng',
    price: 350,
    patch: {top: 'lolita_dress', topColor: '#F39DB6'},
  },
  {
    id: 'top_lolita_sky',
    category: 'tops',
    name: 'Váy Công Chúa Ren Xanh',
    price: 350,
    patch: {top: 'lolita_dress', topColor: '#86BCEE'},
  },
  {
    id: 'top_trench_camel',
    category: 'tops',
    name: 'Áo Khoác Măng Tô Nâu Sữa',
    price: 310,
    patch: {top: 'trench_coat', topColor: '#C9A276'},
  },
  {
    id: 'top_academy_blazer_navy',
    category: 'tops',
    name: 'Áo Vest Học Viện Xanh Than',
    price: 290,
    patch: {top: 'academy_blazer', topColor: '#2B3E5C'},
  },
  {
    id: 'top_academy_blazer_wine',
    category: 'tops',
    name: 'Áo Vest Học Viện Đỏ Rượu',
    price: 290,
    patch: {top: 'academy_blazer', topColor: '#7E2B3D'},
  },
  {
    id: 'top_bomber_emerald',
    category: 'tops',
    name: 'Áo Khoác Bomber Xanh Rêu',
    price: 265,
    patch: {top: 'bomber_jacket', topColor: '#3E6B58'},
  },
  {
    id: 'top_bomber_black',
    category: 'tops',
    name: 'Áo Khoác Bomber Đen Bạc',
    price: 265,
    patch: {top: 'bomber_jacket', topColor: '#2E323D'},
  },
  {
    id: 'top_turtleneck_cream',
    category: 'tops',
    name: 'Áo Len Cổ Lọ Kem Ấm',
    price: 195,
    patch: {top: 'turtleneck_sweater', topColor: '#EFE4D2'},
  },
  {
    id: 'top_turtleneck_mocha',
    category: 'tops',
    name: 'Áo Len Cổ Lọ Nâu Mocha',
    price: 195,
    patch: {top: 'turtleneck_sweater', topColor: '#8B6249'},
  },
  {
    id: 'top_hawaii_aqua',
    category: 'tops',
    name: 'Áo Sơ Mi Hè Hawaii Biển',
    price: 185,
    patch: {top: 'hawaii_shirt', topColor: '#48B5D6'},
  },
  // === BST PICNIC CARO, HALLOWEEN P.1, NGỖNG ĐI HỌC & POMPOMPURIN ===
  {
    id: 'top_picnic_dress_red',
    category: 'tops',
    name: 'Váy Yếm Caro Picnic Đỏ',
    price: 330,
    patch: {top: 'picnic_dress', topColor: '#E84F5E'},
  },
  {
    id: 'top_picnic_shirt_red',
    category: 'tops',
    name: 'Áo Sơ Mi Cà Vạt Caro Picnic',
    price: 285,
    patch: {top: 'picnic_shirt', topColor: '#E84F5E'},
  },
  {
    id: 'top_goose_pinafore',
    category: 'tops',
    name: 'Váy Yếm Ngỗng Xanh Rêu',
    price: 345,
    patch: {top: 'goose_pinafore_dress', topColor: '#7EA83B'},
  },
  {
    id: 'top_goose_raglan',
    category: 'tops',
    name: 'Áo Raglan Ngỗng Đi Học',
    price: 275,
    patch: {top: 'goose_raglan_tee', topColor: '#7EA83B'},
  },
  // === BST MÈO ĐEN & TRUNG THU ĐOÀN VIÊN ===
  {
    id: 'top_midautumn_girl',
    category: 'tops',
    name: 'Áo Đầm Trung Thu Đoàn Viên',
    price: 410,
    patch: {top: 'midautumn_girl_top', topColor: '#E0282C'},
  },
  {
    id: 'top_midautumn_boy',
    category: 'tops',
    name: 'Áo Gấm Trung Thu Nam',
    price: 385,
    patch: {top: 'midautumn_boy_top', topColor: '#DF262A'},
  },
  {
    id: 'top_student_vest_navy',
    category: 'tops',
    name: 'Áo Sơ Mi Ghi Lê Học Sinh Navy',
    price: 190,
    patch: {top: 'cardigan_vest', topColor: '#2E4365'},
  },
  {
    id: 'top_ao_ba_ba_khan_ran',
    category: 'tops',
    name: 'Áo Bà Ba Khăn Rằn Miền Tây',
    price: 300,
    patch: {top: 'ao_ba_ba_khan_ran', topColor: '#C46A32'},
    ethnicShop: true,
  },

  // ========== 2. QUẦN ==========
  {
    id: 'bot_judy_pants',
    category: 'bottoms',
    species: 'bunny',
    name: 'Quần Cảnh Sát Thỏ Xinh',
    price: 135,
    patch: {bottom: 'judy_pants', bottomColor: '#1E3C72'},
  },
  {
    id: 'bot_nick_pants',
    category: 'bottoms',
    species: 'fox',
    name: 'Quần Kaki Cáo Đỏ',
    price: 135,
    patch: {bottom: 'nick_pants', bottomColor: '#B58D67'},
  },
  {
    id: 'bot_pleated_navy',
    category: 'bottoms',
    name: 'Váy Xếp Ly Xanh Navy',
    price: 115,
    patch: {bottom: 'pleated_skirt', bottomColor: '#3B526B'},
  },
  {
    id: 'bot_office_trousers',
    category: 'bottoms',
    name: 'Quần công sở nam',
    price: 145,
    patch: {bottom: 'office_trousers', bottomColor: '#17181C'},
  },
  {
    id: 'bot_office_skirt',
    category: 'bottoms',
    name: 'Váy công sở nữ',
    price: 145,
    patch: {bottom: 'office_skirt', bottomColor: '#2B3544'},
  },
  {
    id: 'bot_shorts_charcoal',
    category: 'bottoms',
    name: 'Quần Short Xám Than',
    price: 120,
    patch: {bottom: 'denim_shorts', bottomColor: '#3A3E4B'},
  },
  {
    id: 'bot_trousers_denim',
    category: 'bottoms',
    name: 'Quần Ống Suông Xanh',
    price: 175,
    patch: {bottom: 'wide_trousers', bottomColor: '#4A6FA5'},
  },
  {
    id: 'bot_midi_cream',
    category: 'bottoms',
    name: 'Váy Xòe Trắng Kem',
    price: 150,
    patch: {bottom: 'midi_skirt', bottomColor: '#F4EDE2'},
  },
  {
    id: 'bot_pleated_sakura',
    category: 'bottoms',
    name: 'Váy Xếp Ly Hồng Phấn',
    price: 160,
    patch: {bottom: 'pleated_skirt', bottomColor: '#E99EB0'},
  },
  {
    id: 'bot_trousers_khaki',
    category: 'bottoms',
    name: 'Quần Dài Nâu Sữa',
    price: 170,
    patch: {bottom: 'wide_trousers', bottomColor: '#C29D7B'},
  },
  {
    id: 'bot_trousers_charcoal',
    category: 'bottoms',
    name: 'Quần Ống Suông Xám Than',
    price: 165,
    patch: {bottom: 'wide_trousers', bottomColor: '#3B3E47'},
  },
  {
    id: 'bot_cargo_khaki',
    category: 'bottoms',
    name: 'Quần Short Túi Hộp Kaki',
    price: 135,
    patch: {bottom: 'cargo_shorts', bottomColor: '#D8B98E'},
  },
  {
    id: 'bot_cargo_brown',
    category: 'bottoms',
    name: 'Quần Short Dã Ngoại Nâu',
    price: 135,
    patch: {bottom: 'cargo_shorts', bottomColor: '#7B5C47'},
  },
  {
    id: 'bot_sport_blue',
    category: 'bottoms',
    name: 'Quần Short Thể Thao Xanh',
    price: 125,
    patch: {bottom: 'sport_shorts', bottomColor: '#638BE0'},
  },
  {
    id: 'bot_aline_white',
    category: 'bottoms',
    name: 'Chân Váy Chữ A Trắng',
    price: 135,
    patch: {bottom: 'a_line_skirt', bottomColor: '#FFFFFF'},
  },
  {
    id: 'bot_aline_navy',
    category: 'bottoms',
    name: 'Chân Váy Chữ A Xanh Navy',
    price: 135,
    patch: {bottom: 'a_line_skirt', bottomColor: '#364968'},
  },
  {
    id: 'bot_pleated_white',
    category: 'bottoms',
    name: 'Váy Xếp Ly Trắng Tinh',
    price: 145,
    patch: {bottom: 'pleated_skirt', bottomColor: '#FFFFFF'},
  },
  {
    id: 'bot_panda_pajama_pink',
    category: 'bottoms',
    name: 'Quần Pyjama Gấu Trúc Hồng',
    price: 165,
    patch: {bottom: 'pajama_pants', bottomColor: '#F788C2'},
  },
  {
    id: 'bot_panda_pajama_blue',
    category: 'bottoms',
    name: 'Quần Pyjama Gấu Trúc Xanh',
    price: 165,
    patch: {bottom: 'pajama_pants', bottomColor: '#6EAFF2'},
  },
  {
    id: 'bot_tunic_white',
    category: 'bottoms',
    name: 'Quần Lụa Ống Rộng Trắng',
    price: 185,
    patch: {bottom: 'tunic_pants', bottomColor: '#F9F8F4'},
  },
  {
    id: 'bot_sport_red',
    category: 'bottoms',
    name: 'Quần Short Thể Thao Đỏ',
    price: 145,
    patch: {bottom: 'sport_shorts', bottomColor: '#DE3939'},
  },
  {
    id: 'bot_cloud_shorts',
    category: 'bottoms',
    name: 'Quần Short Mây Bồng Bềnh',
    price: 155,
    patch: {bottom: 'cloud_shorts', bottomColor: '#6DC6F7'},
  },
  {
    id: 'bot_silk_culottes_ivory',
    category: 'bottoms',
    name: 'Quần Lụa Áo Dài Trắng Ngà',
    price: 190,
    patch: {bottom: 'silk_culottes', bottomColor: '#FAF7F0'},
  },
  {
    id: 'bot_silk_culottes_gold',
    category: 'bottoms',
    name: 'Quần Lụa Áo Dài Vàng Nhạt',
    price: 190,
    patch: {bottom: 'silk_culottes', bottomColor: '#F3DDA0'},
  },
  {
    id: 'bot_tiered_lace_pink',
    category: 'bottoms',
    name: 'Váy Tầng Ren Hồng Phấn',
    price: 185,
    patch: {bottom: 'tiered_lace_skirt', bottomColor: '#F6B5C6'},
  },
  {
    id: 'bot_tiered_lace_cream',
    category: 'bottoms',
    name: 'Váy Tầng Ren Trắng Kem',
    price: 185,
    patch: {bottom: 'tiered_lace_skirt', bottomColor: '#FFF7EC'},
  },
  {
    id: 'bot_plaid_skirt_red',
    category: 'bottoms',
    name: 'Chân Váy Kẻ Caro Đỏ',
    price: 175,
    patch: {bottom: 'plaid_skirt', bottomColor: '#C84B59'},
  },
  {
    id: 'bot_plaid_skirt_navy',
    category: 'bottoms',
    name: 'Chân Váy Kẻ Caro Xanh',
    price: 175,
    patch: {bottom: 'plaid_skirt', bottomColor: '#36557D'},
  },
  {
    id: 'bot_cargo_pants_olive',
    category: 'bottoms',
    name: 'Quần Túi Hộp Dài Xanh Rêu',
    price: 195,
    patch: {bottom: 'cargo_pants', bottomColor: '#5B6B4F'},
  },
  {
    id: 'bot_flare_jeans_blue',
    category: 'bottoms',
    name: 'Quần Jean Ống Loe Xanh',
    price: 190,
    patch: {bottom: 'flare_jeans', bottomColor: '#4B74A8'},
  },
  {
    id: 'bot_picnic_chinos',
    category: 'bottoms',
    name: 'Quần Kaki Kem Thắt Lưng',
    price: 175,
    patch: {bottom: 'picnic_chinos', bottomColor: '#F3DFC4'},
  },
  {
    id: 'bot_goose_shorts',
    category: 'bottoms',
    name: 'Quần Bí Xanh Rêu Bé Ngỗng',
    price: 225,
    patch: {bottom: 'goose_puff_shorts', bottomColor: '#7EA83B'},
  },
  {
    id: 'bot_midautumn_bloomers',
    category: 'bottoms',
    name: 'Quần Bí Trung Thu Nữ',
    price: 220,
    patch: {bottom: 'midautumn_bloomers', bottomColor: '#FFFDFB'},
  },
  {
    id: 'bot_midautumn_boy_pants',
    category: 'bottoms',
    name: 'Quần Mây Bạc Trung Thu Nam',
    price: 265,
    patch: {bottom: 'midautumn_boy_pants', bottomColor: '#1C1A20'},
  },
  {
    id: 'bottom_quan_ba_ba',
    category: 'bottoms',
    name: 'Quần Bà Ba Miền Tây',
    price: 220,
    patch: {bottom: 'quan_ba_ba', bottomColor: '#C46A32'},
    ethnicShop: true,
  },

  // ========== 3. BIỂU CẢM RIÊNG THEO LOÀI (THỎ XINH · NỮ / CÁO ĐỎ · NAM) ==========
  // --- 7 Biểu Cảm Thỏ Xinh (Nữ) ---
  {
    id: 'face_bunny_default',
    category: 'face',
    species: 'bunny',
    name: 'Biểu Cảm Thỏ Xinh Ngọt Ngào',
    price: 65,
    patch: {
      species: 'bunny',
      eyeStyle: 'bunny_default',
      eyeColor: '#7E49B3',
      expression: 'bunny_sweet',
      blush: true,
    },
  },
  {
    id: 'face_bunny_sparkle',
    category: 'face',
    species: 'bunny',
    name: 'Thỏ Xinh Mắt Sao Lấp Lánh',
    price: 95,
    patch: {
      species: 'bunny',
      eyeStyle: 'bunny_sparkle',
      eyeColor: '#9155C9',
      expression: 'bunny_sparkle',
      blush: true,
    },
  },
  {
    id: 'face_bunny_wink',
    category: 'face',
    species: 'bunny',
    name: 'Thỏ Xinh Nháy Mắt Tinh Nghịch',
    price: 90,
    patch: {
      species: 'bunny',
      eyeStyle: 'bunny_wink',
      eyeColor: '#7E49B3',
      expression: 'bunny_wink',
      blush: true,
    },
  },
  {
    id: 'face_bunny_pout',
    category: 'face',
    species: 'bunny',
    name: 'Thỏ Xinh Phụng Phịu Khẽ Mếu',
    price: 95,
    patch: {
      species: 'bunny',
      eyeStyle: 'bunny_pout',
      eyeColor: '#6E46A6',
      expression: 'bunny_pout',
      blush: true,
    },
  },
  {
    id: 'face_bunny_sleepy',
    category: 'face',
    species: 'bunny',
    name: 'Thỏ Xinh Ngái Ngủ Êm Ái',
    price: 85,
    patch: {
      species: 'bunny',
      eyeStyle: 'bunny_sleepy',
      eyeColor: '#7E49B3',
      expression: 'bunny_sleepy',
      blush: true,
    },
  },
  {
    id: 'face_bunny_love',
    category: 'face',
    species: 'bunny',
    name: 'Thỏ Xinh Mắt Tim Thả Thính',
    price: 115,
    patch: {
      species: 'bunny',
      eyeStyle: 'bunny_love',
      eyeColor: '#D9468F',
      expression: 'bunny_love',
      blush: true,
    },
  },
  {
    id: 'face_bunny_confident',
    category: 'face',
    species: 'bunny',
    name: 'Thỏ Xinh Cảnh Sát Tự Tin',
    price: 105,
    patch: {
      species: 'bunny',
      eyeStyle: 'bunny_confident',
      eyeColor: '#7E49B3',
      expression: 'bunny_confident',
      blush: false,
    },
  },
  {
    id: 'face_bunny_bubble',
    category: 'face',
    species: 'bunny',
    name: 'Thỏ Xinh Thổi Bong Bóng Singum',
    price: 105,
    patch: {
      species: 'bunny',
      eyeStyle: 'bunny_default',
      eyeColor: '#7E49B3',
      expression: 'bunny_bubble',
      blush: true,
    },
  },

  // --- Biểu Cảm Cáo Đỏ (Nam) ---
  {
    id: 'face_fox_default',
    category: 'face',
    species: 'fox',
    name: 'Biểu Cảm Cáo Đỏ Lém Lỉnh',
    price: 65,
    patch: {
      species: 'fox',
      eyeStyle: 'fox_default',
      eyeColor: '#3E8C4F',
      expression: 'fox_smirk',
      blush: false,
    },
  },
  {
    id: 'face_fox_sparkle',
    category: 'face',
    species: 'fox',
    name: 'Cáo Đỏ Mắt Sao Hào Hứng',
    price: 95,
    patch: {
      species: 'fox',
      eyeStyle: 'fox_sparkle',
      eyeColor: '#419E57',
      expression: 'fox_sparkle',
      blush: false,
    },
  },
  {
    id: 'face_fox_wink',
    category: 'face',
    species: 'fox',
    name: 'Cáo Đỏ Nháy Mắt Duyên Dáng',
    price: 90,
    patch: {
      species: 'fox',
      eyeStyle: 'fox_wink',
      eyeColor: '#3E8C4F',
      expression: 'fox_wink',
      blush: false,
    },
  },
  {
    id: 'face_fox_pout',
    category: 'face',
    species: 'fox',
    name: 'Cáo Đỏ Giận Dỗi Mếu Nhẹ',
    price: 95,
    patch: {
      species: 'fox',
      eyeStyle: 'fox_pout',
      eyeColor: '#3A7D4A',
      expression: 'fox_pout',
      blush: true,
    },
  },
  {
    id: 'face_fox_sleepy',
    category: 'face',
    species: 'fox',
    name: 'Cáo Đỏ Ngái Ngủ Lười Biếng',
    price: 85,
    patch: {
      species: 'fox',
      eyeStyle: 'fox_sleepy',
      eyeColor: '#3E8C4F',
      expression: 'fox_sleepy',
      blush: false,
    },
  },
  {
    id: 'face_fox_love',
    category: 'face',
    species: 'fox',
    name: 'Cáo Đỏ Mắt Tim Ngọt Ngào',
    price: 115,
    patch: {
      species: 'fox',
      eyeStyle: 'fox_love',
      eyeColor: '#D9468F',
      expression: 'fox_love',
      blush: true,
    },
  },
  {
    id: 'face_fox_cool',
    category: 'face',
    species: 'fox',
    name: 'Cáo Đỏ Ngầu Thổi Singum',
    price: 135,
    patch: {
      species: 'fox',
      eyeStyle: 'fox_cool',
      eyeColor: '#3E8C4F',
      expression: 'fox_cool',
      blush: false,
    },
  },

  // ========== 4. MŨ & BĂNG ĐÔ KHOÉT TAI (TÁCH RIÊNG NAM / NỮ) ==========
  // --- Mũ & Băng Đô Thỏ Xinh (Nữ) ---
  {
    id: 'head_beret_coral_girl',
    category: 'head',
    species: 'bunny',
    name: 'Mũ Nồi Nữ Đỏ San Hô',
    price: 95,
    patch: {headItem: 'beret_girl', headItemColor: '#E57A6B'},
  },
  {
    id: 'head_beret_cream_girl',
    category: 'head',
    species: 'bunny',
    name: 'Mũ Nồi Nữ Trắng Kem',
    price: 120,
    patch: {headItem: 'beret_girl', headItemColor: '#F4EDE2'},
  },
  {
    id: 'head_sunhat_girl',
    category: 'head',
    species: 'bunny',
    name: 'Mũ Cói Vành Rộng (Nữ)',
    price: 125,
    patch: {headItem: 'sunhat_girl', headItemColor: '#EBD08E'},
  },
  {
    id: 'head_flower_crown_girl',
    category: 'head',
    species: 'bunny',
    name: 'Vòng Hoa Cúc Nhí (Nữ)',
    price: 160,
    patch: {headItem: 'flower_crown_girl', headItemColor: '#F7A8B8'},
  },
  {
    id: 'head_ribbon_girl',
    category: 'head',
    species: 'bunny',
    name: 'Cài Nơ Xanh Pastel (Nữ)',
    price: 105,
    patch: {headItem: 'ribbon_bow_girl', headItemColor: '#6BAEE6'},
  },
  {
    id: 'head_cap_girl',
    category: 'head',
    species: 'bunny',
    name: 'Mũ Lưỡi Trai Nữ Hồng Phấn',
    price: 110,
    patch: {headItem: 'cap_girl', headItemColor: '#F29BB2'},
  },
  {
    id: 'head_rainbow_cap_girl',
    category: 'head',
    species: 'bunny',
    name: 'Mũ Lưỡi Trai Cầu Vồng (Nữ)',
    price: 185,
    patch: {headItem: 'rainbow_cap_girl', headItemColor: '#F2B44D'},
  },
  {
    id: 'head_beanie_girl',
    category: 'head',
    species: 'bunny',
    name: 'Mũ Len Nữ Khoét Tai',
    price: 115,
    patch: {headItem: 'beanie_girl', headItemColor: '#E69F78'},
  },
  {
    id: 'head_cc_beanie_girl',
    category: 'head',
    species: 'bunny',
    name: 'Mũ Len CC Nữ Khoét Tai',
    price: 170,
    patch: {headItem: 'cc_beanie_girl', headItemColor: '#7A5440'},
  },
  {
    id: 'head_bucket_girl',
    category: 'head',
    species: 'bunny',
    name: 'Mũ Tai Bèo Nữ Khoét Tai',
    price: 120,
    patch: {headItem: 'bucket_hat_girl', headItemColor: '#DFBA87'},
  },
  {
    id: 'head_cloud_bucket_girl',
    category: 'head',
    species: 'bunny',
    name: 'Mũ Tai Bèo Mây (Nữ)',
    price: 190,
    patch: {headItem: 'cloud_bucket_girl', headItemColor: '#37BCE8'},
  },
  {
    id: 'head_chick_hat_girl',
    category: 'head',
    species: 'bunny',
    name: 'Mũ Vịt Vàng (Nữ)',
    price: 215,
    patch: {headItem: 'chick_hat_girl', headItemColor: '#F6CB45'},
  },
  {
    id: 'head_angel_halo_girl',
    category: 'head',
    species: 'bunny',
    name: 'Vòng Thiên Thần (Nữ)',
    price: 290,
    patch: {headItem: 'angel_halo_girl', headItemColor: '#FFF3A8'},
  },
  {
    id: 'head_non_la_girl',
    category: 'head',
    species: 'bunny',
    name: 'Nón Lá Khoét Tai (Nữ)',
    price: 165,
    patch: {headItem: 'non_la_girl', headItemColor: '#EBD39D'},
  },
  {
    id: 'head_khan_dong_girl',
    category: 'head',
    species: 'bunny',
    name: 'Khăn Đóng Gấm Đỏ (Nữ)',
    price: 210,
    patch: {headItem: 'khan_dong_girl', headItemColor: '#C93030'},
  },
  {
    id: 'head_royal_crown_girl',
    category: 'head',
    species: 'bunny',
    name: 'Vương Miện Hoàng Gia (Nữ)',
    price: 340,
    patch: {headItem: 'royal_crown_girl', headItemColor: '#F5C94C'},
  },
  {
    id: 'head_headphone_girl',
    category: 'head',
    species: 'bunny',
    name: 'Tai Nghe Pastel (Nữ)',
    price: 245,
    patch: {headItem: 'headphone_girl', headItemColor: '#F5A6C0'},
  },
  {
    id: 'head_picnic_bonnet_girl',
    category: 'head',
    species: 'bunny',
    name: 'Mũ Tai Bèo Caro (Nữ)',
    price: 215,
    patch: {headItem: 'picnic_bonnet_girl', headItemColor: '#E84F5E'},
  },
  {
    id: 'head_sunflower_hat_girl',
    category: 'head',
    species: 'bunny',
    name: 'Mũ Vành Hướng Dương (Nữ)',
    price: 230,
    patch: {headItem: 'sunflower_hat_girl', headItemColor: '#F39A27'},
  },

  // --- Mũ Cáo Đỏ (Nam) ---
  {
    id: 'head_cap_boy',
    category: 'head',
    species: 'fox',
    name: 'Mũ Lưỡi Trai Nam Xanh Mây',
    price: 110,
    patch: {headItem: 'cap_boy', headItemColor: '#4B86B4'},
  },
  {
    id: 'head_rainbow_cap_boy',
    category: 'head',
    species: 'fox',
    name: 'Mũ Lưỡi Trai Cầu Vồng (Nam)',
    price: 185,
    patch: {headItem: 'rainbow_cap_boy', headItemColor: '#E07A38'},
  },
  {
    id: 'head_beret_boy',
    category: 'head',
    species: 'fox',
    name: 'Mũ Nồi Nam Xanh Than',
    price: 115,
    patch: {headItem: 'beret_boy', headItemColor: '#4B647D'},
  },
  {
    id: 'head_beanie_boy',
    category: 'head',
    species: 'fox',
    name: 'Mũ Len Nam Vàng Ấm',
    price: 115,
    patch: {headItem: 'beanie_boy', headItemColor: '#D89A48'},
  },
  {
    id: 'head_cc_beanie_boy',
    category: 'head',
    species: 'fox',
    name: 'Mũ Len CC Nam Khoét Tai',
    price: 170,
    patch: {headItem: 'cc_beanie_boy', headItemColor: '#593A27'},
  },
  {
    id: 'head_bucket_boy',
    category: 'head',
    species: 'fox',
    name: 'Mũ Tai Bèo Nam Khoét Tai',
    price: 120,
    patch: {headItem: 'bucket_hat_boy', headItemColor: '#7D8C6D'},
  },
  {
    id: 'head_cloud_bucket_boy',
    category: 'head',
    species: 'fox',
    name: 'Mũ Tai Bèo Mây (Nam)',
    price: 190,
    patch: {headItem: 'cloud_bucket_boy', headItemColor: '#37BCE8'},
  },
  {
    id: 'head_sunhat_boy',
    category: 'head',
    species: 'fox',
    name: 'Mũ Cói Dã Ngoại (Nam)',
    price: 125,
    patch: {headItem: 'sunhat_boy', headItemColor: '#DFC285'},
  },
  {
    id: 'head_frog_bucket_boy',
    category: 'head',
    species: 'fox',
    name: 'Mũ Tai Bèo Ếch Xanh (Nam)',
    price: 220,
    patch: {headItem: 'frog_bucket_boy', headItemColor: '#61A648'},
  },
  {
    id: 'head_angel_halo_boy',
    category: 'head',
    species: 'fox',
    name: 'Vòng Thiên Thần (Nam)',
    price: 290,
    patch: {headItem: 'angel_halo_boy', headItemColor: '#FFF3A8'},
  },
  {
    id: 'head_non_la_boy',
    category: 'head',
    species: 'fox',
    name: 'Nón Lá Khoét Tai (Nam)',
    price: 165,
    patch: {headItem: 'non_la_boy', headItemColor: '#EBD39D'},
  },
  {
    id: 'head_khan_dong_boy',
    category: 'head',
    species: 'fox',
    name: 'Khăn Đóng Gấm Nam',
    price: 225,
    patch: {headItem: 'khan_dong_boy', headItemColor: '#25426B'},
  },
  {
    id: 'head_royal_crown_boy',
    category: 'head',
    species: 'fox',
    name: 'Vương Miện Hoàng Gia (Nam)',
    price: 340,
    patch: {headItem: 'royal_crown_boy', headItemColor: '#F5C94C'},
  },
  {
    id: 'head_headphone_boy',
    category: 'head',
    species: 'fox',
    name: 'Tai Nghe Gaming (Nam)',
    price: 245,
    patch: {headItem: 'headphone_boy', headItemColor: '#4D90CE'},
  },
  {
    id: 'head_khan_ran_boy',
    category: 'head',
    species: 'fox',
    name: 'Khăn Rằn Quấn Trán (Nam)',
    price: 165,
    patch: {headItem: 'khan_ran_boy', headItemColor: '#232428'},
    ethnicShop: true,
  },

  // ========== 5. PHỤ KIỆN ==========
  {
    id: 'acc_glasses_girl',
    category: 'accessories',
    species: 'bunny',
    name: 'Kính Tròn Nữ Nhẹ Nhàng',
    price: 90,
    patch: {accessory: 'glasses_girl', accessoryColor: '#6E4B3A'},
  },
  {
    id: 'acc_glasses_boy',
    category: 'accessories',
    species: 'fox',
    name: 'Kính Tròn Nam Thanh Lịch',
    price: 90,
    patch: {accessory: 'glasses_boy', accessoryColor: '#3E4652'},
  },
  {
    id: 'acc_sunglasses_girl',
    category: 'accessories',
    species: 'bunny',
    name: 'Kính Râm Thời Trang (Nữ)',
    price: 140,
    patch: {accessory: 'sunglasses_girl', accessoryColor: '#252830'},
  },
  {
    id: 'acc_sunglasses_boy',
    category: 'accessories',
    species: 'fox',
    name: 'Kính Râm Ngầu (Nam)',
    price: 140,
    patch: {accessory: 'sunglasses_boy', accessoryColor: '#1F232B'},
  },
  {
    id: 'acc_star_glasses_girl',
    category: 'accessories',
    species: 'bunny',
    name: 'Kính Ngôi Sao Vàng (Nữ)',
    price: 175,
    patch: {accessory: 'star_glasses_girl', accessoryColor: '#F3BA3D'},
  },
  {
    id: 'acc_star_glasses_boy',
    category: 'accessories',
    species: 'fox',
    name: 'Kính Ngôi Sao Vàng (Nam)',
    price: 175,
    patch: {accessory: 'star_glasses_boy', accessoryColor: '#F3BA3D'},
  },
  {
    id: 'acc_scarf_red',
    category: 'accessories',
    name: 'Khăn Choàng Đỏ Ấm',
    price: 125,
    patch: {accessory: 'scarf', accessoryColor: '#D95F5F'},
  },
  {
    id: 'acc_scarf_mint',
    category: 'accessories',
    name: 'Khăn Choàng Bạc Hà',
    price: 125,
    patch: {accessory: 'scarf', accessoryColor: '#74BFA9'},
  },
  {
    id: 'acc_scarf_cream',
    category: 'accessories',
    name: 'Khăn Choàng Len Kem',
    price: 125,
    patch: {accessory: 'scarf', accessoryColor: '#D8BC98'},
  },
  {
    id: 'acc_pearl_necklace',
    category: 'accessories',
    name: 'Vòng Cổ Ngọc Trai',
    price: 180,
    patch: {accessory: 'pearl_necklace', accessoryColor: '#FFFDF7'},
  },
  {
    id: 'acc_pearl_ribbon_choker',
    category: 'accessories',
    name: 'Vòng Cổ Nơ Ngọc Trai Đỏ',
    price: 190,
    patch: {accessory: 'pearl_ribbon_choker', accessoryColor: '#D94B64'},
  },
  {
    id: 'acc_camera_strap',
    category: 'accessories',
    name: 'Máy Ảnh Retro Cầm Hai Tay',
    price: 260,
    patch: {accessory: 'camera_strap', accessoryColor: '#3B3438'},
  },

  // ========== 5B. BALO / CÁNH ==========
  {
    id: 'bp_fish_plush',
    category: 'backpacks',
    name: 'Balo Bé Cá Môi Hồng',
    price: 260,
    patch: {backpack: 'fish_plush', backpackColor: '#5CC4DF'},
  },
  {
    id: 'bp_lamb_blue',
    category: 'backpacks',
    name: 'Balo Cừu Bông Xanh Dương',
    price: 275,
    patch: {backpack: 'lamb_plush', backpackColor: '#7EC2F5'},
  },
  {
    id: 'bp_lamb_red',
    category: 'backpacks',
    name: 'Balo Cừu Bông Đỏ Dâu',
    price: 275,
    patch: {backpack: 'lamb_plush', backpackColor: '#E84855'},
  },
  {
    id: 'bp_lamb_pink',
    category: 'backpacks',
    name: 'Balo Cừu Bông Hồng Phấn',
    price: 275,
    patch: {backpack: 'lamb_plush', backpackColor: '#F7A8C4'},
  },
  {
    id: 'bp_chick_plush',
    category: 'backpacks',
    name: 'Balo Vịt Con Vàng Nắng',
    price: 225,
    patch: {backpack: 'chick_plush', backpackColor: '#F7CF52'},
  },
  {
    id: 'bp_bee_plush',
    category: 'backpacks',
    name: 'Balo Ong Vàng Chăm Chỉ',
    price: 210,
    patch: {backpack: 'bee_plush', backpackColor: '#F7C631'},
  },
  {
    id: 'bp_honey_bear',
    category: 'backpacks',
    name: 'Balo Mật Ong Gấu Nâu',
    price: 220,
    patch: {backpack: 'honey_bear', backpackColor: '#F2BE38'},
  },
  {
    id: 'bp_carrot_basket',
    category: 'backpacks',
    name: 'Gùi Mây Cà Rốt Tươi',
    price: 185,
    patch: {backpack: 'carrot_basket', backpackColor: '#E8B274'},
  },
  {
    id: 'bp_angel_wings',
    category: 'backpacks',
    name: 'Cánh Thiên Thần Trắng',
    price: 340,
    patch: {backpack: 'angel_wings', backpackColor: '#FFF7FA'},
  },
  {
    id: 'bp_bunny_plush',
    category: 'backpacks',
    name: 'Balo Thỏ Hồng Tai Dài',
    price: 285,
    patch: {backpack: 'bunny_plush', backpackColor: '#F7A8C4'},
  },
  {
    id: 'bp_strawberry_bear',
    category: 'backpacks',
    name: 'Balo Gấu Dâu Tây Ngọt Ngào',
    price: 295,
    patch: {backpack: 'strawberry_bear', backpackColor: '#EE6983'},
  },
  {
    id: 'bp_astro_pack',
    category: 'backpacks',
    name: 'Balo Phi Hành Gia Tên Lửa',
    price: 315,
    patch: {backpack: 'astro_pack', backpackColor: '#F2F5FA'},
  },
  {
    id: 'bp_crystal_wings',
    category: 'backpacks',
    name: 'Cánh Bướm Pha Lê Xanh',
    price: 680,
    patch: {backpack: 'crystal_wings', backpackColor: '#8ED8FF'},
  },
  {
    id: 'bp_goose_cross_bag',
    category: 'backpacks',
    name: 'Balo Ngỗng Trắng Xinh Xắn',
    price: 310,
    patch: {backpack: 'goose_cross_bag', backpackColor: '#FFFDF7'},
  },
  {
    id: 'bp_student_bag_gingham',
    category: 'backpacks',
    name: 'Túi Đeo Vai Caro Đỏ',
    price: 235,
    patch: {backpack: 'student_bag_gingham', backpackColor: '#DF3D48'},
  },
  {
    id: 'bp_student_bag_brown',
    category: 'backpacks',
    name: 'Túi Đeo Vai Học Sinh Da Nâu',
    price: 245,
    patch: {backpack: 'student_bag_brown', backpackColor: '#7A4D30'},
  },
  {
    id: 'bp_student_bag_navy',
    category: 'backpacks',
    name: 'Túi Đeo Vai Học Sinh Xanh Than',
    price: 240,
    patch: {backpack: 'student_bag_navy', backpackColor: '#2B3E5E'},
  },

  // ========== 6. GIÀY ==========
  {
    id: 'shoe_judy_boots',
    category: 'shoes',
    species: 'bunny',
    name: 'Giày Bốt Thỏ Xinh',
    price: 125,
    patch: {shoes: 'judy_boots', shoeColor: '#25262E'},
  },
  {
    id: 'shoe_nick_paws',
    category: 'shoes',
    species: 'fox',
    name: 'Chân Cáo Đỏ Nâu',
    price: 125,
    patch: {shoes: 'nick_paws', shoeColor: '#7B3C22'},
  },
  {
    id: 'shoe_mary_black',
    category: 'shoes',
    name: 'Giày Búp Bê Đen',
    price: 95,
    patch: {shoes: 'mary_janes', shoeColor: '#3A2B2B'},
  },
  {
    id: 'shoe_sneaker_white',
    category: 'shoes',
    name: 'Giày Thể Thao Trắng',
    price: 135,
    patch: {shoes: 'sneakers', shoeColor: '#FFFFFF'},
  },
  {
    id: 'shoe_sneaker_pink',
    category: 'shoes',
    name: 'Giày Thể Thao Hồng',
    price: 150,
    patch: {shoes: 'sneakers', shoeColor: '#F4A3B4'},
  },
  {
    id: 'shoe_boots_brown',
    category: 'shoes',
    name: 'Bốt Da Cổ Thấp Nâu',
    price: 165,
    patch: {shoes: 'boots', shoeColor: '#6E4936'},
  },
  {
    id: 'shoe_loafers_cream',
    category: 'shoes',
    name: 'Giày Lười Kem Sữa',
    price: 130,
    patch: {shoes: 'loafers', shoeColor: '#D8B894'},
  },
  {
    id: 'shoe_sneaker_blue',
    category: 'shoes',
    name: 'Giày Thể Thao Xanh Dương',
    price: 135,
    patch: {shoes: 'sneakers', shoeColor: '#5E84D6'},
  },
  {
    id: 'shoe_sneaker_moss',
    category: 'shoes',
    name: 'Giày Thể Thao Xanh Rêu',
    price: 135,
    patch: {shoes: 'sneakers', shoeColor: '#69895B'},
  },
  {
    id: 'shoe_sneaker_lavender',
    category: 'shoes',
    name: 'Giày Thể Thao Tím Nhạt',
    price: 145,
    patch: {shoes: 'sneakers', shoeColor: '#B79CE8'},
  },
  {
    id: 'shoe_mary_pink',
    category: 'shoes',
    name: 'Giày Búp Bê Hồng Phấn',
    price: 115,
    patch: {shoes: 'mary_janes', shoeColor: '#F2A4B6'},
  },
  {
    id: 'shoe_mary_yellow',
    category: 'shoes',
    name: 'Giày Búp Bê Vàng Nắng',
    price: 115,
    patch: {shoes: 'mary_janes', shoeColor: '#EAB949'},
  },
  {
    id: 'shoe_loafers_brown',
    category: 'shoes',
    name: 'Giày Dã Ngoại Nâu',
    price: 130,
    patch: {shoes: 'loafers', shoeColor: '#7C5742'},
  },
  {
    id: 'shoe_crocs_fish',
    category: 'shoes',
    name: 'Dép Crocs Cá Xanh Hồng',
    price: 210,
    patch: {shoes: 'crocs_fish', shoeColor: '#5CC4DF'},
  },
  {
    id: 'shoe_crocs_panda',
    category: 'shoes',
    name: 'Dép Crocs Gấu Trúc',
    price: 220,
    patch: {shoes: 'crocs_panda', shoeColor: '#FFFFFF'},
  },
  {
    id: 'shoe_crocs_chick',
    category: 'shoes',
    name: 'Dép Crocs Vịt Vàng',
    price: 205,
    patch: {shoes: 'crocs_chick', shoeColor: '#F8CE48'},
  },
  {
    id: 'shoe_crocs_frog',
    category: 'shoes',
    name: 'Dép Crocs Ếch Xanh',
    price: 215,
    patch: {shoes: 'crocs_frog', shoeColor: '#6CC763'},
  },
  {
    id: 'shoe_crocs_bunny',
    category: 'shoes',
    name: 'Dép Crocs Thỏ Hồng Tai Dài',
    price: 230,
    patch: {shoes: 'crocs_bunny', shoeColor: '#F7A8C4'},
  },
  {
    id: 'shoe_crocs_dino',
    category: 'shoes',
    name: 'Dép Crocs Khủng Long Xanh',
    price: 230,
    patch: {shoes: 'crocs_dino', shoeColor: '#5DC288'},
  },
  {
    id: 'shoe_platform_sneakers',
    category: 'shoes',
    name: 'Giày Sneaker Đế Độn Kem',
    price: 200,
    patch: {shoes: 'platform_sneakers', shoeColor: '#FAF3E6'},
  },
  {
    id: 'shoe_ribbon_heels',
    category: 'shoes',
    name: 'Giày Búp Bê Nơ Ngọc Trai',
    price: 185,
    patch: {shoes: 'ribbon_heels', shoeColor: '#E8738E'},
  },
  {
    id: 'shoe_rain_boots_red',
    category: 'shoes',
    name: 'Ủng Đi Mưa Đỏ Trắng',
    price: 180,
    patch: {shoes: 'rain_boots', shoeColor: '#E03D45'},
  },
  {
    id: 'shoe_rain_boots_cream',
    category: 'shoes',
    name: 'Ủng Đi Mưa Kem Vàng',
    price: 180,
    patch: {shoes: 'rain_boots', shoeColor: '#F5E7C6'},
  },
  {
    id: 'shoe_goose_slippers',
    category: 'shoes',
    name: 'Dép Lê Bé Ngỗng Xanh Rêu',
    price: 190,
    patch: {shoes: 'goose_slippers', shoeColor: '#7EA83B'},
  },
  {
    id: 'shoe_midautumn_girl_boots',
    category: 'shoes',
    name: 'Bốt Đỏ Trung Thu Nữ',
    price: 245,
    patch: {shoes: 'midautumn_girl_boots', shoeColor: '#E0282C'},
  },
  {
    id: 'shoe_midautumn_boy_boots',
    category: 'shoes',
    name: 'Bốt Mây Trung Thu Nam',
    price: 235,
    patch: {shoes: 'midautumn_boy_boots', shoeColor: '#1E1B24'},
  },
  {
    id: 'shoe_student_mary_socks',
    category: 'shoes',
    name: 'Giày Học Sinh Tất Cao Trắng',
    price: 155,
    patch: {shoes: 'student_mary_socks', shoeColor: '#242126'},
  },
  {
    id: 'shoe_student_loafers',
    category: 'shoes',
    name: 'Giày Tây Học Sinh Nam',
    price: 155,
    patch: {shoes: 'student_loafers', shoeColor: '#242126'},
  },
  {
    id: 'shoe_dep_to_ong',
    category: 'shoes',
    name: 'Dép Tổ Ong Huyền Thoại',
    price: 180,
    patch: {shoes: 'dep_to_ong', shoeColor: '#F4EEDB'},
    ethnicShop: true,
  },

  // ========== 7. CẦM TAY ==========
  {
    id: 'hand_milk_tea',
    category: 'handheld',
    name: 'Ly Trà Sữa Trân Châu',
    price: 115,
    patch: {handheld: 'milk_tea', handheldColor: '#E5BE8A'},
  },
  {
    id: 'hand_plush_bear',
    category: 'handheld',
    name: 'Gấu Bông Nâu Nhỏ',
    price: 210,
    patch: {handheld: 'plush_bear', handheldColor: '#B57B4C'},
  },
  {
    id: 'hand_bouquet',
    category: 'handheld',
    name: 'Bó Hoa Hướng Dương',
    price: 175,
    patch: {handheld: 'flower_bouquet', handheldColor: '#F6C445'},
  },
  {
    id: 'hand_blue_roses',
    category: 'handheld',
    name: 'Bó Hoa Hồng Xanh',
    price: 235,
    patch: {handheld: 'blue_rose_bouquet', handheldColor: '#5598EE'},
  },
  {
    id: 'hand_cupid_bow',
    category: 'handheld',
    name: 'Cung Tên Cupid Vàng',
    price: 250,
    patch: {handheld: 'cupid_bow', handheldColor: '#E8B24B'},
  },
  {
    id: 'hand_tote_bag',
    category: 'handheld',
    name: 'Túi Tote Vải Kem',
    price: 140,
    patch: {handheld: 'tote_bag', handheldColor: '#EFE4D0'},
  },
  {
    id: 'hand_umbrella',
    category: 'handheld',
    name: 'Dù Cầm Tay Hồng',
    price: 240,
    patch: {handheld: 'mini_umbrella', handheldColor: '#EC8CA1'},
  },
  {
    id: 'hand_paper_lantern',
    category: 'handheld',
    name: 'Đèn Lồng Đỏ Lễ Hội',
    price: 215,
    patch: {handheld: 'paper_lantern', handheldColor: '#EA3B3B'},
  },
  {
    id: 'hand_lotus_fan',
    category: 'handheld',
    name: 'Quạt Giấy Hoa Sen',
    price: 195,
    patch: {handheld: 'lotus_fan', handheldColor: '#F7B7C8'},
  },
  {
    id: 'hand_matcha_latte',
    category: 'handheld',
    name: 'Ly Matcha Kem Cheese',
    price: 135,
    patch: {handheld: 'matcha_latte', handheldColor: '#6EBA6A'},
  },
  {
    id: 'hand_daisy_flower',
    category: 'handheld',
    name: 'Cành Hoa Cúc Trắng Xinh',
    price: 135,
    patch: {handheld: 'daisy_flower', handheldColor: '#FFFFFF'},
  },
  {
    id: 'hand_star_lantern',
    category: 'handheld',
    name: 'Lồng Đèn Ngôi Sao Trung Thu',
    price: 255,
    patch: {handheld: 'star_lantern', handheldColor: '#E23030'},
  },
  {
    id: 'hand_rooster_lantern',
    category: 'handheld',
    name: 'Lồng Đèn Gà Trống Trung Thu',
    price: 275,
    patch: {handheld: 'rooster_lantern', handheldColor: '#56C44E'},
  },
  ...HDDOLL_SHOP_ITEMS,
];

export const SHOP_SETS: ShopSet[] = [
  {
    id: 'set_judy_zpd_girl',
    species: 'bunny',
    name: 'Set Cảnh Sát Thỏ Xinh (Nữ)',
    subtitle: 'Biểu cảm tự tin · Đồng phục cảnh sát · Quần đệm gối · Bốt Thỏ Xinh',
    price: 450,
    itemIds: [
      'face_bunny_confident',
      'top_judy_uniform',
      'bot_judy_pants',
      'shoe_judy_boots',
    ],
    patch: {
      species: 'bunny',
      furColor: '#D7DCE6',
      skinTone: '#D7DCE6',
      eyeStyle: 'bunny_confident',
      eyeColor: '#7E49B3',
      expression: 'bunny_confident',
      headItem: 'none',
      top: 'judy_uniform',
      topColor: '#2B83C6',
      bottom: 'judy_pants',
      bottomColor: '#1E3C72',
      backpack: 'none',
      shoes: 'judy_boots',
      shoeColor: '#25262E',
      accessory: 'none',
      handheld: 'none',
    },
  },
  {
    id: 'set_nick_wilde_boy',
    species: 'fox',
    name: 'Set Cáo Đỏ Lém Lỉnh (Nam)',
    subtitle: 'Biểu cảm thổi singum · Sơ mi cà vạt xanh bơ · Quần kaki · Chân Cáo Đỏ',
    price: 460,
    itemIds: [
      'face_fox_cool',
      'top_nick_shirt',
      'bot_nick_pants',
      'shoe_nick_paws',
    ],
    patch: {
      species: 'fox',
      furColor: '#E06B28',
      skinTone: '#E06B28',
      eyeStyle: 'fox_cool',
      eyeColor: '#3E8C4F',
      expression: 'fox_cool',
      headItem: 'none',
      top: 'nick_shirt',
      topColor: '#98CF58',
      bottom: 'nick_pants',
      bottomColor: '#B58D67',
      backpack: 'none',
      shoes: 'nick_paws',
      shoeColor: '#7B3C22',
      accessory: 'none',
      handheld: 'none',
    },
  },
  {
    id: 'set_student_2011_girl',
    species: 'bunny',
    name: 'Set Học Sinh Caro Đỏ 20-11 (Nữ)',
    subtitle: 'Mũ tai bèo caro · Váy yếm sơ mi · Túi đeo vai · Tất cao',
    price: 840,
    itemIds: [
      'head_picnic_bonnet_girl',
      'top_picnic_dress_red',
      'bot_pleated_white',
      'bp_student_bag_gingham',
      'shoe_student_mary_socks',
    ],
    patch: {
      species: 'bunny',
      headItem: 'picnic_bonnet_girl',
      headItemColor: '#E84F5E',
      top: 'picnic_dress',
      topColor: '#E84F5E',
      bottom: 'pleated_skirt',
      bottomColor: '#FFFFFF',
      backpack: 'student_bag_gingham',
      backpackColor: '#DF3D48',
      shoes: 'student_mary_socks',
      shoeColor: '#242126',
      accessory: 'none',
      handheld: 'none',
    },
  },
  {
    id: 'set_student_2011_boy',
    species: 'fox',
    name: 'Set Học Sinh Caro Đỏ 20-11 (Nam)',
    subtitle: 'Sơ mi cà vạt caro · Quần kaki kem · Túi đeo vai nam',
    price: 720,
    itemIds: [
      'top_picnic_shirt_red',
      'bot_picnic_chinos',
      'bp_student_bag_gingham',
      'shoe_student_loafers',
    ],
    patch: {
      species: 'fox',
      headItem: 'none',
      top: 'picnic_shirt',
      topColor: '#E84F5E',
      bottom: 'picnic_chinos',
      bottomColor: '#F3DFC4',
      backpack: 'student_bag_gingham',
      backpackColor: '#DF3D48',
      shoes: 'student_loafers',
      shoeColor: '#242126',
      accessory: 'none',
      handheld: 'none',
    },
  },
  {
    id: 'set_student_academy_girl',
    species: 'bunny',
    name: 'Set Học Sinh Học Viện (Nữ)',
    subtitle: 'Mũ nồi san hô · Áo blazer navy · Váy caro đỏ · Túi đeo vai da nâu',
    price: 820,
    itemIds: [
      'head_beret_coral_girl',
      'top_academy_blazer_navy',
      'bot_plaid_skirt_red',
      'bp_student_bag_brown',
      'shoe_student_mary_socks',
    ],
    patch: {
      species: 'bunny',
      headItem: 'beret_girl',
      headItemColor: '#E57A6B',
      top: 'academy_blazer',
      topColor: '#2E4365',
      bottom: 'plaid_skirt',
      bottomColor: '#C84B59',
      backpack: 'student_bag_brown',
      backpackColor: '#7A4D30',
      shoes: 'student_mary_socks',
      shoeColor: '#242126',
      accessory: 'none',
      handheld: 'none',
    },
  },
  {
    id: 'set_student_academy_boy',
    species: 'fox',
    name: 'Set Học Sinh Học Viện (Nam)',
    subtitle: 'Áo blazer học viện · Quần âu xám · Túi đeo vai xanh than',
    price: 740,
    itemIds: [
      'top_academy_blazer_navy',
      'bot_trousers_charcoal',
      'bp_student_bag_navy',
      'shoe_student_loafers',
    ],
    patch: {
      species: 'fox',
      headItem: 'none',
      top: 'academy_blazer',
      topColor: '#2E4365',
      bottom: 'wide_trousers',
      bottomColor: '#3B3E47',
      backpack: 'student_bag_navy',
      backpackColor: '#2B3E5E',
      shoes: 'student_loafers',
      shoeColor: '#242126',
      accessory: 'none',
      handheld: 'none',
    },
  },
  {
    id: 'set_student_sailor_girl',
    species: 'bunny',
    name: 'Set Học Sinh Thủy Thủ (Nữ)',
    subtitle: 'Cài nơ xanh pastel · Áo thủy thủ navy · Váy xếp ly · Túi đeo vai',
    price: 680,
    itemIds: [
      'head_ribbon_girl',
      'top_sailor_navy',
      'bot_pleated_navy',
      'bp_student_bag_navy',
      'shoe_student_mary_socks',
    ],
    patch: {
      species: 'bunny',
      headItem: 'ribbon_bow_girl',
      headItemColor: '#6BAEE6',
      top: 'sailor_blouse',
      topColor: '#3772A8',
      bottom: 'pleated_skirt',
      bottomColor: '#3B526B',
      backpack: 'student_bag_navy',
      backpackColor: '#2B3E5E',
      shoes: 'student_mary_socks',
      shoeColor: '#242126',
      accessory: 'none',
      handheld: 'none',
    },
  },
  {
    id: 'set_student_vest_boy',
    species: 'fox',
    name: 'Set Học Sinh Ghi Lê Thanh Lịch (Nam)',
    subtitle: 'Sơ mi ghi lê navy · Quần nâu sữa · Kính tròn nam · Túi da nâu',
    price: 740,
    itemIds: [
      'top_student_vest_navy',
      'bot_trousers_khaki',
      'bp_student_bag_brown',
      'shoe_student_loafers',
      'acc_glasses_boy',
    ],
    patch: {
      species: 'fox',
      headItem: 'none',
      top: 'cardigan_vest',
      topColor: '#2E4365',
      bottom: 'wide_trousers',
      bottomColor: '#C29D7B',
      backpack: 'student_bag_brown',
      backpackColor: '#7A4D30',
      shoes: 'student_loafers',
      shoeColor: '#242126',
      accessory: 'glasses_boy',
      accessoryColor: '#3E4652',
      handheld: 'none',
    },
  },
  {
    id: 'set_cau_ba_mien_tay',
    species: 'fox',
    name: 'Set Cậu Ba Miền Tây',
    subtitle: 'Khăn rằn quấn trán · Áo bà ba khăn rằn · Quần bà ba · Dép tổ ong',
    price: 890,
    ethnicShop: true,
    itemIds: [
      'head_khan_ran_boy',
      'top_ao_ba_ba_khan_ran',
      'bottom_quan_ba_ba',
      'shoe_dep_to_ong',
    ],
    patch: {
      species: 'fox',
      headItem: 'khan_ran_boy',
      headItemColor: '#232428',
      top: 'ao_ba_ba_khan_ran',
      topColor: '#C46A32',
      bottom: 'quan_ba_ba',
      bottomColor: '#C46A32',
      shoes: 'dep_to_ong',
      shoeColor: '#F4EEDB',
      accessory: 'none',
      backpack: 'none',
      handheld: 'none',
    },
  },
];

// Kept for legacy compatibility
export const AVATAR_PRESETS: AvatarPreset[] = [
  {
    id: 'autumn_tea',
    label: 'Mặc Định',
    config: {
      species: DEFAULT_AVATAR.species,
      furColor: DEFAULT_AVATAR.furColor,
      skinTone: DEFAULT_AVATAR.skinTone,
      eyeStyle: DEFAULT_AVATAR.eyeStyle,
      eyeColor: DEFAULT_AVATAR.eyeColor,
      expression: DEFAULT_AVATAR.expression,
      blush: DEFAULT_AVATAR.blush,
      top: DEFAULT_AVATAR.top,
      topColor: DEFAULT_AVATAR.topColor,
      bottom: DEFAULT_AVATAR.bottom,
      bottomColor: DEFAULT_AVATAR.bottomColor,
      shoes: DEFAULT_AVATAR.shoes,
      shoeColor: DEFAULT_AVATAR.shoeColor,
      headItem: DEFAULT_AVATAR.headItem,
      headItemColor: DEFAULT_AVATAR.headItemColor,
      accessory: DEFAULT_AVATAR.accessory,
      accessoryColor: DEFAULT_AVATAR.accessoryColor,
      backpack: DEFAULT_AVATAR.backpack,
      backpackColor: DEFAULT_AVATAR.backpackColor,
      handheld: DEFAULT_AVATAR.handheld,
      handheldColor: DEFAULT_AVATAR.handheldColor,
    },
  },
];

export const FUR_COLOR_SWATCHES: Record<
  CharacterSpecies,
  {label: string; color: string}[]
> = {
  bunny: [
    {label: 'Xám Ngọc Trai', color: '#D7DCE6'},
    {label: 'Xám Bạc', color: '#C3C9D3'},
    {label: 'Oải Hương', color: '#E3E5EE'},
    {label: 'Kem Sữa', color: '#F3EBE4'},
    {label: 'Hồng Pastel', color: '#F6D2DC'},
  ],
  fox: [
    {label: 'Cam Nick', color: '#E06B28'},
    {label: 'Cam Đỏ', color: '#CC5E24'},
    {label: 'Mật Ong', color: '#E88B42'},
    {label: 'Đỏ Gạch', color: '#BA5226'},
    {label: 'Vàng Cáo', color: '#D99B52'},
  ],
};

export const EYE_COLOR_SWATCHES: {label: string; color: string}[] = [
  {label: 'Tím Thỏ', color: '#7E49B3'},
  {label: 'Lục Bảo', color: '#3E8C4F'},
  {label: 'Xanh Trời', color: '#3B82F6'},
  {label: 'Hổ Phách', color: '#C97B2B'},
  {label: 'Hồng Tim', color: '#D9468F'},
  {label: 'Nâu Ấm', color: '#5E3F2E'},
];

const BUNNY_DEFAULT_FUR = '#D7DCE6';
const FOX_DEFAULT_FUR = '#E06B28';
const BUNNY_DEFAULT_EYE = '#7E49B3';
const FOX_DEFAULT_EYE = '#3E8C4F';

const EYE_SWAP_MAP: Record<EyeStyle, EyeStyle> = {
  bunny_default: 'fox_default',
  bunny_sparkle: 'fox_sparkle',
  bunny_wink: 'fox_wink',
  bunny_pout: 'fox_pout',
  bunny_sleepy: 'fox_sleepy',
  bunny_love: 'fox_love',
  bunny_confident: 'fox_cool',
  fox_default: 'bunny_default',
  fox_sparkle: 'bunny_sparkle',
  fox_wink: 'bunny_wink',
  fox_pout: 'bunny_pout',
  fox_sleepy: 'bunny_sleepy',
  fox_love: 'bunny_love',
  fox_cool: 'bunny_confident',
};

const EXPR_SWAP_MAP: Record<ExpressionStyle, ExpressionStyle> = {
  bunny_sweet: 'fox_smirk',
  bunny_sparkle: 'fox_sparkle',
  bunny_wink: 'fox_wink',
  bunny_pout: 'fox_pout',
  bunny_sleepy: 'fox_sleepy',
  bunny_love: 'fox_love',
  bunny_confident: 'fox_cool',
  bunny_bubble: 'fox_cool',
  fox_smirk: 'bunny_sweet',
  fox_sparkle: 'bunny_sparkle',
  fox_wink: 'bunny_wink',
  fox_pout: 'bunny_pout',
  fox_sleepy: 'bunny_sleepy',
  fox_love: 'bunny_love',
  fox_cool: 'bunny_confident',
};

function findSwappedHeadItem(
  curHead: HeadItemStyle,
  targetSpecies: CharacterSpecies,
  ownedIds?: string[],
): HeadItemStyle {
  if (curHead === 'none') return 'none';
  const curItem = SHOP_ITEMS.find(
    (i) => i.category === 'head' && i.patch.headItem === curHead,
  );
  if (!curItem?.species || curItem.species === targetSpecies) return curHead;

  const swapStyle = curHead.endsWith('_girl')
    ? (`${curHead.slice(0, -5)}_boy` as HeadItemStyle)
    : curHead.endsWith('_boy')
      ? (`${curHead.slice(0, -4)}_girl` as HeadItemStyle)
      : null;

  if (!swapStyle) return 'none';
  const counterItem = SHOP_ITEMS.find(
    (i) =>
      i.category === 'head' &&
      i.patch.headItem === swapStyle &&
      (!i.species || i.species === targetSpecies),
  );
  if (!counterItem) return 'none';
  if (ownedIds && !ownedIds.includes(counterItem.id) && counterItem.price > 0) {
    return 'none';
  }
  return swapStyle;
}

function findSwappedAccessory(
  curAcc: AccessoryStyle,
  targetSpecies: CharacterSpecies,
  ownedIds?: string[],
): AccessoryStyle {
  if (curAcc === 'none') return 'none';
  const curItem = SHOP_ITEMS.find(
    (i) => i.category === 'accessories' && i.patch.accessory === curAcc,
  );
  if (!curItem?.species || curItem.species === targetSpecies) return curAcc;

  const swapStyle = curAcc.endsWith('_girl')
    ? (`${curAcc.slice(0, -5)}_boy` as AccessoryStyle)
    : curAcc.endsWith('_boy')
      ? (`${curAcc.slice(0, -4)}_girl` as AccessoryStyle)
      : null;

  if (!swapStyle) return 'none';
  const counterItem = SHOP_ITEMS.find(
    (i) =>
      i.category === 'accessories' &&
      i.patch.accessory === swapStyle &&
      (!i.species || i.species === targetSpecies),
  );
  if (!counterItem) return 'none';
  if (ownedIds && !ownedIds.includes(counterItem.id) && counterItem.price > 0) {
    return 'none';
  }
  return swapStyle;
}

// ───────────────────────── GIỚI TÍNH CỦA TRANG PHỤC ─────────────────────────
// Trong game: Cáo Đỏ = Nam, Thỏ Xinh = Nữ. Đồ "chỉ dành cho Nữ" (áo dài nữ, váy, đầm...) và
// đồ "chỉ dành cho Nam" (áo dài nam, sơ mi cà vạt...) KHÔNG được mặc chéo giới.

export type WearGender = 'male' | 'female';

const FEMALE_ONLY_TOPS: ReadonlySet<string> = new Set([
  'judy_uniform',
  'sundress',
  'sailor_blouse',
  'ribbon_blouse',
  'pinafore_dress',
  'office_female',
  'coin_tunic',
  'ao_dai_lotus',
  'ao_dai_peach',
  'ao_dai_white',
  'lolita_dress',
  'picnic_dress',
  'goose_pinafore_dress',
  'midautumn_girl_top',
]);
const MALE_ONLY_TOPS: ReadonlySet<string> = new Set([
  'nick_shirt',
  'office_male',
  'ao_dai_nam',
  'midautumn_boy_top',
  'picnic_shirt',
  'goose_raglan_tee',
  'vampire_prince_coat',
]);
const FEMALE_ONLY_BOTTOMS: ReadonlySet<string> = new Set([
  'judy_pants',
  'pleated_skirt',
  'midi_skirt',
  'office_skirt',
  'a_line_skirt',
  'tiered_lace_skirt',
  'plaid_skirt',
  'midautumn_bloomers',
]);
const MALE_ONLY_BOTTOMS: ReadonlySet<string> = new Set([
  'nick_pants',
  'office_trousers',
  'picnic_chinos',
  'midautumn_boy_pants',
]);
const FEMALE_ONLY_SHOES: ReadonlySet<string> = new Set([
  'judy_boots',
  'mary_janes',
  'ribbon_heels',
  'midautumn_girl_boots',
  'student_mary_socks',
]);
const MALE_ONLY_SHOES: ReadonlySet<string> = new Set([
  'nick_paws',
  'midautumn_boy_boots',
  'student_loafers',
]);

export function speciesToGender(species: CharacterSpecies): WearGender {
  return species === 'fox' ? 'male' : 'female';
}

function genderOfPiece(
  value: unknown,
  femaleSet: ReadonlySet<string>,
  maleSet: ReadonlySet<string>,
): WearGender | null {
  if (typeof value !== 'string') return null;
  if (femaleSet.has(value)) return 'female';
  if (maleSet.has(value)) return 'male';
  return null;
}

export function getTopGender(top: string | undefined): WearGender | null {
  return genderOfPiece(top, FEMALE_ONLY_TOPS, MALE_ONLY_TOPS);
}
export function getBottomGender(bottom: string | undefined): WearGender | null {
  return genderOfPiece(bottom, FEMALE_ONLY_BOTTOMS, MALE_ONLY_BOTTOMS);
}
export function getShoesGender(shoes: string | undefined): WearGender | null {
  return genderOfPiece(shoes, FEMALE_ONLY_SHOES, MALE_ONLY_SHOES);
}

/** Giới tính yêu cầu của 1 bản vá trang phục (null = đồ unisex). */
export function getPatchGender(patch: Partial<AvatarConfig>): WearGender | null {
  const found = new Set<WearGender>();
  const t = getTopGender(patch.top);
  const b = getBottomGender(patch.bottom);
  const sh = getShoesGender(patch.shoes);
  if (t) found.add(t);
  if (b) found.add(b);
  if (sh) found.add(sh);
  if (found.size === 1) return Array.from(found)[0];
  return null;
}

export function getShopItemGender(item: {species?: CharacterSpecies; patch: Partial<AvatarConfig>}): WearGender | null {
  if (item.species) return speciesToGender(item.species);
  return getPatchGender(item.patch);
}

/**
 * Đồ KHÔNG gắn species (không tự đổi nhân vật) mà khác giới với nhân vật hiện tại => không được mặc.
 * Đồ có gắn species vẫn giữ cơ chế cũ (thử/mặc sẽ chuyển nhân vật sang đúng loài).
 */
export function isShopEntryBlockedForSpecies(
  entry: {species?: CharacterSpecies; patch: Partial<AvatarConfig>},
  avatarSpecies: CharacterSpecies,
): WearGender | null {
  if (entry.species) return null;
  const g = getPatchGender(entry.patch);
  if (!g) return null;
  return g === speciesToGender(avatarSpecies) ? null : g;
}

export function genderLabelVi(g: WearGender): string {
  return g === 'female' ? 'Chỉ dành cho Nữ' : 'Chỉ dành cho Nam';
}

/** Tráo bộ đồ khác giới bằng bộ đồ khởi đầu đúng giới (áo / quần / giày độc lập). */
export function enforceOutfitGender(avatar: AvatarConfig): AvatarConfig {
  const want = speciesToGender(avatar.species);
  const starter =
    avatar.species === 'fox' ? STARTER_CHARACTER_OPTIONS[1].avatar : STARTER_CHARACTER_OPTIONS[0].avatar;
  let next = avatar;
  const topG = getTopGender(avatar.top);
  if (topG && topG !== want) {
    next = {...next, top: starter.top, topColor: starter.topColor};
  }
  const botG = getBottomGender(avatar.bottom);
  if (botG && botG !== want) {
    next = {...next, bottom: starter.bottom, bottomColor: starter.bottomColor};
  }
  const shoeG = getShoesGender(avatar.shoes);
  if (shoeG && shoeG !== want) {
    next = {...next, shoes: starter.shoes, shoeColor: starter.shoeColor};
  }
  return next;
}

export function switchAvatarSpecies(
  base: AvatarConfig,
  targetSpecies: CharacterSpecies,
  ownedIds?: string[],
  swapStarterOutfit = false,
): AvatarConfig {
  return enforceOutfitGender(
    switchAvatarSpeciesCore(base, targetSpecies, ownedIds, swapStarterOutfit),
  );
}

function switchAvatarSpeciesCore(
  base: AvatarConfig,
  targetSpecies: CharacterSpecies,
  ownedIds?: string[],
  swapStarterOutfit = false,
): AvatarConfig {
  if (base.species === targetSpecies) return base;

  const nextDefaultFur =
    targetSpecies === 'bunny' ? BUNNY_DEFAULT_FUR : FOX_DEFAULT_FUR;
  const targetSwatches = FUR_COLOR_SWATCHES[targetSpecies].map((s) =>
    s.color.toUpperCase(),
  );
  const currentFurUpper = (base.furColor || base.skinTone || '').toUpperCase();
  const nextFur = targetSwatches.includes(currentFurUpper)
    ? (base.furColor || base.skinTone)
    : nextDefaultFur;

  const oldDefaultEye =
    base.species === 'bunny' ? BUNNY_DEFAULT_EYE : FOX_DEFAULT_EYE;
  const targetDefaultEye =
    targetSpecies === 'bunny' ? BUNNY_DEFAULT_EYE : FOX_DEFAULT_EYE;
  const nextEyeColor =
    (base.eyeColor || '').toUpperCase() === oldDefaultEye.toUpperCase()
      ? targetDefaultEye
      : base.eyeColor || targetDefaultEye;

  const mappedEye =
    EYE_SWAP_MAP[base.eyeStyle] ??
    (targetSpecies === 'bunny' ? 'bunny_default' : 'fox_default');
  const nextEyeStyle: EyeStyle = mappedEye.startsWith(`${targetSpecies}_`)
    ? mappedEye
    : targetSpecies === 'bunny'
      ? 'bunny_default'
      : 'fox_default';

  const mappedExpr =
    EXPR_SWAP_MAP[base.expression] ??
    (targetSpecies === 'bunny' ? 'bunny_sweet' : 'fox_smirk');
  const nextExpression: ExpressionStyle = mappedExpr.startsWith(`${targetSpecies}_`)
    ? mappedExpr
    : targetSpecies === 'bunny'
      ? 'bunny_sweet'
      : 'fox_smirk';

  const nextHeadItem = findSwappedHeadItem(base.headItem, targetSpecies, ownedIds);
  const nextAccessory = findSwappedAccessory(base.accessory, targetSpecies, ownedIds);

  let nextTop: TopStyle = base.top;
  let nextTopColor = base.topColor;
  let nextBottom: BottomStyle = base.bottom;
  let nextBottomColor = base.bottomColor;
  let nextShoes: ShoeStyle = base.shoes;
  let nextShoeColor = base.shoeColor;

  if (swapStarterOutfit) {
    if (targetSpecies === 'fox') {
      if (base.top === 'judy_uniform') {
        nextTop = 'nick_shirt';
        nextTopColor = '#98CF58';
      }
      if (base.bottom === 'judy_pants') {
        nextBottom = 'nick_pants';
        nextBottomColor = '#B58D67';
      }
      if (base.shoes === 'judy_boots') {
        nextShoes = 'nick_paws';
        nextShoeColor = '#7B3C22';
      }
    } else {
      if (base.top === 'nick_shirt') {
        nextTop = 'judy_uniform';
        nextTopColor = '#2B83C6';
      }
      if (base.bottom === 'nick_pants') {
        nextBottom = 'judy_pants';
        nextBottomColor = '#1E3C72';
      }
      if (base.shoes === 'nick_paws') {
        nextShoes = 'judy_boots';
        nextShoeColor = '#25262E';
      }
    }
  }

  return {
    ...base,
    species: targetSpecies,
    furColor: nextFur,
    skinTone: nextFur,
    eyeStyle: nextEyeStyle,
    eyeColor: nextEyeColor,
    expression: nextExpression,
    blush:
      targetSpecies === 'bunny'
        ? nextExpression !== 'bunny_confident'
        : nextExpression === 'fox_pout' || nextExpression === 'fox_love',
    headItem: nextHeadItem,
    accessory: nextAccessory,
    top: nextTop,
    topColor: nextTopColor,
    bottom: nextBottom,
    bottomColor: nextBottomColor,
    shoes: nextShoes,
    shoeColor: nextShoeColor,
  };
}

export function applyFashionPatch(
  base: AvatarConfig,
  patch: Partial<AvatarConfig>,
  explicitSpecies?: CharacterSpecies,
): AvatarConfig {
  const targetSpecies = patch.species ?? explicitSpecies;
  const adapted =
    targetSpecies && targetSpecies !== base.species
      ? switchAvatarSpecies(base, targetSpecies, undefined, false)
      : base;

  const merged: AvatarConfig = {
    ...adapted,
    ...patch,
    species: targetSpecies ?? adapted.species,
  };

  if (patch.furColor) {
    merged.skinTone = patch.furColor;
  } else if (patch.skinTone) {
    merged.furColor = patch.skinTone;
  } else {
    merged.furColor = merged.furColor || merged.skinTone;
    merged.skinTone = merged.furColor;
  }

  // Chốt chặn cuối: Nam không mặc đồ Nữ, Nữ không mặc đồ Nam
  return enforceOutfitGender(merged);
}

const VALID_BUNNY_EYES = new Set<EyeStyle>([
  'bunny_default',
  'bunny_sparkle',
  'bunny_wink',
  'bunny_pout',
  'bunny_sleepy',
  'bunny_love',
  'bunny_confident',
]);
const VALID_FOX_EYES = new Set<EyeStyle>([
  'fox_default',
  'fox_sparkle',
  'fox_wink',
  'fox_pout',
  'fox_sleepy',
  'fox_love',
  'fox_cool',
]);
const VALID_BUNNY_EXPRS = new Set<ExpressionStyle>([
  'bunny_sweet',
  'bunny_sparkle',
  'bunny_wink',
  'bunny_pout',
  'bunny_sleepy',
  'bunny_love',
  'bunny_confident',
  'bunny_bubble',
]);
const VALID_FOX_EXPRS = new Set<ExpressionStyle>([
  'fox_smirk',
  'fox_sparkle',
  'fox_wink',
  'fox_pout',
  'fox_sleepy',
  'fox_love',
  'fox_cool',
]);

const VALID_HEAD_ITEMS = new Set<string>([
  'none',
  ...SHOP_ITEMS.filter((i) => i.category === 'head')
    .map((i) => String(i.patch.headItem ?? ''))
    .filter(Boolean),
]);

const VALID_ACCESSORIES = new Set<string>([
  'none',
  ...SHOP_ITEMS.filter((i) => i.category === 'accessories')
    .map((i) => String(i.patch.accessory ?? ''))
    .filter(Boolean),
]);

const VALID_BACKPACKS = new Set<string>([
  'none',
  ...SHOP_ITEMS.filter((i) => i.category === 'backpacks')
    .map((i) => String(i.patch.backpack ?? ''))
    .filter(Boolean),
]);

const LEGACY_TOP_FALLBACK: Record<string, TopStyle> = {
  sundress: 'knit_sweater',
  witch_cat_dress: 'knit_sweater',
  vampire_lady_dress: 'knit_sweater',
  vampire_prince_coat: 'cardigan_vest',
  pompom_pajama_shirt: 'panda_pajama',
  pompom_sleep_dress: 'picnic_dress',
};

const LEGACY_BOTTOM_FALLBACK: Record<string, BottomStyle> = {
  witch_cat_skirt: 'pleated_skirt',
  vampire_slit_pants: 'wide_trousers',
  pompom_pajama_pants: 'pajama_pants',
};

const LEGACY_SHOE_FALLBACK: Record<string, ShoeStyle> = {
  vampire_buckle_boots: 'mary_janes',
  witch_mary_janes: 'mary_janes',
  pompom_slippers: 'goose_slippers',
};

/** Màu lông thỏ xám cũ (đã lưu trong tài khoản) -> màu sáng, xinh hơn */
const LEGACY_BUNNY_FUR_LIGHTEN: Record<string, string> = {
  '#A3AAB5': '#D7DCE6',
  '#B5B8C4': '#E3E5EE',
  '#ADB3BE': '#DCE0E9',
};

export function normalizeLoadedAvatar(rawInput: unknown): AvatarConfig {
  return enforceOutfitGender(normalizeLoadedAvatarRaw(rawInput));
}

function normalizeLoadedAvatarRaw(rawInput: unknown): AvatarConfig {
  if (!rawInput || typeof rawInput !== 'object') {
    return {...DEFAULT_AVATAR};
  }
  const raw = rawInput as Record<string, unknown>;
  const hasExplicitSpecies = raw.species === 'bunny' || raw.species === 'fox';

  let species: CharacterSpecies;
  if (hasExplicitSpecies) {
    species = raw.species as CharacterSpecies;
  } else {
    const rawTop = String(raw.top ?? '');
    const rawHead = String(raw.headItem ?? '');
    const rawHairBack = String(raw.hairBack ?? '');
    const boySignal =
      rawTop === 'nick_shirt' ||
      rawTop === 'office_male' ||
      rawTop === 'ao_ba_ba_khan_ran' ||
      rawTop === 'ao_dai_nam' ||
      rawTop === 'midautumn_boy_top' ||
      rawTop === 'picnic_shirt' ||
      rawTop === 'goose_raglan_tee' ||
      rawTop === 'vampire_prince_coat' ||
      rawHead.endsWith('_boy') ||
      rawHead === 'khan_ran' ||
      rawHairBack.startsWith('boy_') ||
      rawHairBack === 'hero_wave' ||
      rawHairBack === 'short_crop' ||
      rawHairBack === 'midautumn_spiky';
    species = boySignal ? 'fox' : 'bunny';
  }

  const isFox = species === 'fox';
  const starterBase = isFox
    ? STARTER_CHARACTER_OPTIONS[1].avatar
    : STARTER_CHARACTER_OPTIONS[0].avatar;

  const rawFurColor =
    hasExplicitSpecies && typeof raw.furColor === 'string' && raw.furColor.trim()
      ? raw.furColor.trim()
      : starterBase.furColor!;
  const furColor = isFox
    ? rawFurColor
    : (LEGACY_BUNNY_FUR_LIGHTEN[rawFurColor.toUpperCase()] ?? rawFurColor);

  const rawEye = String(raw.eyeStyle ?? '');
  let eyeStyle: EyeStyle;
  if (isFox && VALID_FOX_EYES.has(rawEye as EyeStyle)) {
    eyeStyle = rawEye as EyeStyle;
  } else if (!isFox && VALID_BUNNY_EYES.has(rawEye as EyeStyle)) {
    eyeStyle = rawEye as EyeStyle;
  } else if (rawEye === 'sparkle' || rawEye === 'starry') {
    eyeStyle = isFox ? 'fox_sparkle' : 'bunny_sparkle';
  } else if (rawEye === 'wink') {
    eyeStyle = isFox ? 'fox_wink' : 'bunny_wink';
  } else if (rawEye === 'box_heart') {
    eyeStyle = isFox ? 'fox_love' : 'bunny_love';
  } else if (rawEye === 'box_sleepy' || rawEye === 'happy_arc' || rawEye === 'cozy') {
    eyeStyle = isFox ? 'fox_sleepy' : 'bunny_sleepy';
  } else if (rawEye === 'teary' || rawEye === 'angry') {
    eyeStyle = isFox ? 'fox_pout' : 'bunny_pout';
  } else if (rawEye === 'cool' || rawEye === 'heroic' || rawEye === 'cool_slit') {
    eyeStyle = isFox ? 'fox_cool' : 'bunny_confident';
  } else {
    eyeStyle = starterBase.eyeStyle;
  }

  const rawExpr = String(raw.expression ?? '');
  let expression: ExpressionStyle;
  if (isFox && VALID_FOX_EXPRS.has(rawExpr as ExpressionStyle)) {
    expression = rawExpr as ExpressionStyle;
  } else if (!isFox && VALID_BUNNY_EXPRS.has(rawExpr as ExpressionStyle)) {
    expression = rawExpr as ExpressionStyle;
  } else if (rawExpr === 'joy_open' || rawExpr === 'grin') {
    expression = isFox ? 'fox_sparkle' : 'bunny_sparkle';
  } else if (rawExpr === 'pout' || rawExpr === 'angry_grr' || rawExpr === 'cry_wail') {
    expression = isFox ? 'fox_pout' : 'bunny_pout';
  } else if (rawExpr === 'yawn') {
    expression = isFox ? 'fox_sleepy' : 'bunny_sleepy';
  } else if (rawExpr === 'kiss' || rawExpr === 'cat_w') {
    expression = isFox ? 'fox_love' : 'bunny_love';
  } else if (rawExpr === 'bubblegum') {
    expression = isFox ? 'fox_cool' : 'bunny_bubble';
  } else if (rawExpr === 'confident' || rawExpr === 'smug') {
    expression = isFox ? 'fox_cool' : 'bunny_confident';
  } else {
    expression = starterBase.expression;
  }

  const eyeColor =
    hasExplicitSpecies && typeof raw.eyeColor === 'string' && raw.eyeColor.trim()
      ? raw.eyeColor.trim()
      : starterBase.eyeColor;

  const rawTop = String(raw.top ?? '');
  const top: TopStyle =
    LEGACY_TOP_FALLBACK[rawTop] ??
    ((rawTop as TopStyle) || starterBase.top);

  const rawBottom = String(raw.bottom ?? '');
  const bottom: BottomStyle =
    LEGACY_BOTTOM_FALLBACK[rawBottom] ??
    ((rawBottom as BottomStyle) || starterBase.bottom);

  const rawShoes = String(raw.shoes ?? '');
  const shoes: ShoeStyle =
    LEGACY_SHOE_FALLBACK[rawShoes] ??
    ((rawShoes as ShoeStyle) || starterBase.shoes);

  const rawHead = String(raw.headItem ?? 'none');
  const sharedHatMap: Record<string, HeadItemStyle> = {
    beret: isFox ? 'beret_boy' : 'beret_girl',
    sunhat: isFox ? 'sunhat_boy' : 'sunhat_girl',
    cap: isFox ? 'cap_boy' : 'cap_girl',
    rainbow_cap: isFox ? 'rainbow_cap_boy' : 'rainbow_cap_girl',
    beanie: isFox ? 'beanie_boy' : 'beanie_girl',
    cc_beanie: isFox ? 'cc_beanie_boy' : 'cc_beanie_girl',
    bucket_hat: isFox ? 'bucket_hat_boy' : 'bucket_hat_girl',
    frog_bucket: 'frog_bucket_boy',
    chick_hat: 'chick_hat_girl',
    cloud_bucket: isFox ? 'cloud_bucket_boy' : 'cloud_bucket_girl',
    angel_halo: isFox ? 'angel_halo_boy' : 'angel_halo_girl',
    non_la: isFox ? 'non_la_boy' : 'non_la_girl',
    khan_dong: isFox ? 'khan_dong_boy' : 'khan_dong_girl',
    royal_crown: isFox ? 'royal_crown_boy' : 'royal_crown_girl',
    headphone: isFox ? 'headphone_boy' : 'headphone_girl',
    sunflower_hat: 'sunflower_hat_girl',
    flower_crown: 'flower_crown_girl',
    ribbon_bow: 'ribbon_bow_girl',
    picnic_bonnet: 'picnic_bonnet_girl',
    khan_ran: 'khan_ran_boy',
    hair_boy_khan_ran: 'khan_ran_boy',
  };
  let headItem: HeadItemStyle = 'none';
  if (sharedHatMap[rawHead]) {
    headItem = sharedHatMap[rawHead];
  } else if (VALID_HEAD_ITEMS.has(rawHead)) {
    headItem = rawHead as HeadItemStyle;
  }
  headItem = findSwappedHeadItem(headItem, species);

  const rawAcc = String(raw.accessory ?? 'none');
  let accessory: AccessoryStyle = 'none';
  if (rawAcc === 'glasses' || rawAcc === 'sunglasses' || rawAcc === 'star_glasses') {
    accessory = `${rawAcc}_${isFox ? 'boy' : 'girl'}` as AccessoryStyle;
  } else if (VALID_ACCESSORIES.has(rawAcc)) {
    accessory = rawAcc as AccessoryStyle;
  }
  accessory = findSwappedAccessory(accessory, species);

  const rawBackpack = String(raw.backpack ?? 'none');
  const backpack: BackpackStyle = VALID_BACKPACKS.has(rawBackpack)
    ? (rawBackpack as BackpackStyle)
    : 'none';

  const trimmedName =
    typeof raw.name === 'string' && raw.name.trim()
      ? raw.name.trim().slice(0, 18)
      : starterBase.name;

  return {
    ...starterBase,
    name: trimmedName,
    species,
    furColor,
    skinTone: furColor,
    eyeStyle,
    eyeColor,
    expression,
    blush:
      typeof raw.blush === 'boolean' ? raw.blush : starterBase.blush,
    top,
    topColor:
      typeof raw.topColor === 'string' && raw.topColor.trim()
        ? raw.topColor.trim()
        : starterBase.topColor,
    bottom,
    bottomColor:
      typeof raw.bottomColor === 'string' && raw.bottomColor.trim()
        ? raw.bottomColor.trim()
        : starterBase.bottomColor,
    shoes,
    shoeColor:
      typeof raw.shoeColor === 'string' && raw.shoeColor.trim()
        ? raw.shoeColor.trim()
        : starterBase.shoeColor,
    headItem,
    headItemColor:
      typeof raw.headItemColor === 'string' && raw.headItemColor.trim()
        ? raw.headItemColor.trim()
        : starterBase.headItemColor,
    accessory,
    accessoryColor:
      typeof raw.accessoryColor === 'string' && raw.accessoryColor.trim()
        ? raw.accessoryColor.trim()
        : starterBase.accessoryColor,
    backpack,
    backpackColor:
      typeof raw.backpackColor === 'string' && raw.backpackColor.trim()
        ? raw.backpackColor.trim()
        : starterBase.backpackColor,
    handheld:
      typeof raw.handheld === 'string' && raw.handheld.trim()
        ? (raw.handheld as AvatarConfig['handheld'])
        : 'none',
    handheldColor:
      typeof raw.handheldColor === 'string' && raw.handheldColor.trim()
        ? raw.handheldColor.trim()
        : starterBase.handheldColor,
    mascotCostume: raw.mascotCostume === 'peppa_pig' ? 'peppa_pig' : undefined,
  };
}

const LEGACY_OWNED_ID_MAP: Record<string, string> = {
  face_bright_warm: 'face_bunny_default',
  face_heroic_slate: 'face_fox_default',
  face_wink_happy: 'face_bunny_wink',
  face_cool_smug: 'face_fox_cool',
  face_sparkle_sweet: 'face_bunny_sparkle',
  face_sleepy_cozy: 'face_bunny_sleepy',
  face_cat_w: 'face_bunny_love',
  face_pout_puff: 'face_bunny_pout',
  box_classic_carton: 'face_fox_default',
  box_cream_warm: 'face_bunny_default',
  box_parcel_love: 'face_bunny_love',
  box_tv_retro: 'face_fox_cool',
  box_cat_cream: 'face_bunny_sparkle',
  box_bunny_sakura: 'face_bunny_default',
  box_frog_mint: 'face_fox_sparkle',
  box_panda_soft: 'face_bunny_sleepy',
  box_student_milk_pink: 'face_bunny_default',
  box_student_milk_blue: 'face_fox_default',
  box_witch_rune: 'face_bunny_confident',
  box_pompom_pudding: 'face_bunny_sweet',
  box_hero_visor: 'face_fox_cool',
  box_midautumn_lantern: 'face_bunny_sparkle',
  head_beret_coral: 'head_beret_coral_girl',
  head_beret_cream: 'head_beret_cream_girl',
  head_beret_slate: 'head_beret_boy',
  head_cap_sky: 'head_cap_boy',
  head_cap_pink: 'head_cap_girl',
  head_rainbow_cap: 'head_rainbow_cap_girl',
  head_sunhat: 'head_sunhat_girl',
  head_flower_crown: 'head_flower_crown_girl',
  head_ribbon_sky: 'head_ribbon_girl',
  head_beanie_autumn: 'head_beanie_boy',
  head_cc_beanie: 'head_cc_beanie_girl',
  head_bucket_tan: 'head_bucket_girl',
  head_cloud_bucket: 'head_cloud_bucket_girl',
  head_frog_bucket: 'head_frog_bucket_boy',
  head_chick_hat: 'head_chick_hat_girl',
  head_angel_halo: 'head_angel_halo_girl',
  head_non_la: 'head_non_la_girl',
  head_khan_dong_red: 'head_khan_dong_girl',
  head_khan_dong_navy: 'head_khan_dong_boy',
  head_royal_crown: 'head_royal_crown_girl',
  head_headphone_pastel: 'head_headphone_girl',
  head_picnic_bonnet: 'head_picnic_bonnet_girl',
  top_sundress_sage: 'top_sweater_butter',
  head_sunflower_hat: 'head_sunflower_hat_girl',
  hair_boy_khan_ran: 'head_khan_ran_boy',
  acc_glasses_wood: 'acc_glasses_boy',
  acc_sunglasses_noir: 'acc_sunglasses_boy',
  acc_star_glasses: 'acc_star_glasses_girl',
  top_vampire_prince: 'top_nick_shirt',
  top_vampire_lady: 'top_judy_uniform',
  top_witch_cat: 'top_sailor_plum',
  top_pompom_pajama: 'top_panda_pajama_pink',
  top_pompom_dress: 'top_pinafore_sunny',
  bot_vampire_pants: 'bot_nick_pants',
  bot_witch_cat_skirt: 'bot_pleated_navy',
  bot_pompom_pants: 'bot_panda_pajama_pink',
  shoe_vampire_boots: 'shoe_boots_brown',
  shoe_witch_mary_janes: 'shoe_mary_black',
  shoe_pompom_slippers: 'shoe_goose_slippers',
};

export function migrateLegacyOwnedIds(rawIds: unknown): string[] {
  if (!Array.isArray(rawIds)) return [...STARTER_OWNED_IDS];
  const mapped = rawIds
    .map((id) => {
      const s = String(id ?? '');
      return LEGACY_OWNED_ID_MAP[s] ?? s;
    })
    .filter((id) => SHOP_ITEMS.some((item) => item.id === id));
  return Array.from(new Set([...STARTER_OWNED_IDS, ...mapped]));
}

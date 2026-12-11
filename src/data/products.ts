import type { Category, Product } from '../types/product'

export const categories: { id: Category; label: string; icon: string }[] = [
  { id: 'smartphones', label: 'Smartphones', icon: '📱' },
  { id: 'laptops', label: 'Notebooks', icon: '💻' },
  { id: 'audio', label: 'Áudio', icon: '🎧' },
  { id: 'tv', label: 'TVs', icon: '📺' },
  { id: 'gaming', label: 'Games', icon: '🎮' },
  { id: 'wearables', label: 'Wearables', icon: '⌚' },
]

export const products: Product[] = [
  {
    id: 'sm-001',
    name: 'Galaxy Nova X1',
    brand: 'Samtech',
    category: 'smartphones',
    price: 3899,
    originalPrice: 4599,
    rating: 4.7,
    reviewCount: 328,
    image:
      'https://images.unsplash.com/photo-1746279133843-810bacc4e54e?w=900&h=900&fit=crop&q=80',
    description:
      'Smartphone premium com tela AMOLED de 6.7", câmera tripla de 108MP e carregamento ultrarrápido de 65W.',
    specs: {
      Tela: '6.7" AMOLED 120Hz',
      Processador: 'Octa-core 3.2GHz',
      RAM: '12GB',
      Armazenamento: '256GB',
      Câmera: '108MP + 12MP + 5MP',
      Bateria: '5000mAh',
    },
    inStock: true,
    isNew: true,
  },
  {
    id: 'sm-002',
    name: 'Pixel Lite 8',
    brand: 'Goggle',
    category: 'smartphones',
    price: 2199,
    rating: 4.5,
    reviewCount: 201,
    image:
      'https://images.pexels.com/photos/3520429/pexels-photo-3520429.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
    description:
      'Design compacto, câmera computacional avançada e Android puro com atualizações garantidas.',
    specs: {
      Tela: '6.1" OLED 90Hz',
      Processador: 'Octa-core 2.8GHz',
      RAM: '8GB',
      Armazenamento: '128GB',
      Câmera: '64MP + 12MP',
      Bateria: '4400mAh',
    },
    inStock: true,
  },
  {
    id: 'sm-003',
    name: 'iFruit 15 Air',
    brand: 'Orchard',
    category: 'smartphones',
    price: 5499,
    originalPrice: 5999,
    rating: 4.9,
    reviewCount: 512,
    image:
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&h=600&fit=crop',
    description:
      'O smartphone mais fino da linha, com chip de última geração e titânio aeroespacial.',
    specs: {
      Tela: '6.1" Super Retina XDR',
      Processador: 'A17 Hexa-core',
      RAM: '8GB',
      Armazenamento: '256GB',
      Câmera: '48MP + 12MP',
      Bateria: '3300mAh',
    },
    inStock: true,
  },
  {
    id: 'lp-001',
    name: 'UltraBook Pro 14',
    brand: 'Delnova',
    category: 'laptops',
    price: 6799,
    originalPrice: 7499,
    rating: 4.6,
    reviewCount: 143,
    image:
      'https://images.pexels.com/photos/29387631/pexels-photo-29387631.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
    description:
      'Notebook ultrafino para produtividade, com tela 2.8K e bateria de 18 horas.',
    specs: {
      Tela: '14" 2.8K IPS',
      Processador: 'Core i7 13ª gen',
      RAM: '16GB',
      Armazenamento: '512GB SSD',
      Peso: '1.3kg',
      Bateria: '18h',
    },
    inStock: true,
    isNew: true,
  },
  {
    id: 'lp-002',
    name: 'GameForce 16 RTX',
    brand: 'Asustek',
    category: 'laptops',
    price: 9299,
    rating: 4.8,
    reviewCount: 97,
    image:
      'https://images.pexels.com/photos/36252249/pexels-photo-36252249.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
    description:
      'Notebook gamer com GPU dedicada de última geração e sistema de refrigeração avançado.',
    specs: {
      Tela: '16" QHD 240Hz',
      Processador: 'Core i9 13ª gen',
      RAM: '32GB',
      Armazenamento: '1TB SSD',
      GPU: 'RTX 4070 8GB',
      Peso: '2.4kg',
    },
    inStock: true,
  },
  {
    id: 'lp-003',
    name: 'BookAir M3',
    brand: 'Orchard',
    category: 'laptops',
    price: 8999,
    rating: 4.9,
    reviewCount: 276,
    image:
      'https://images.pexels.com/photos/234872/pexels-photo-234872.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
    description:
      'Leveza e desempenho com chip proprietário, tela Liquid Retina e silêncio total (fanless).',
    specs: {
      Tela: '13.6" Liquid Retina',
      Processador: 'Chip M3 8-core',
      RAM: '16GB',
      Armazenamento: '512GB SSD',
      Peso: '1.24kg',
      Bateria: '22h',
    },
    inStock: false,
  },
  {
    id: 'au-001',
    name: 'SoundMax ANC Pro',
    brand: 'Sonara',
    category: 'audio',
    price: 1299,
    originalPrice: 1599,
    rating: 4.7,
    reviewCount: 420,
    image:
      'https://images.pexels.com/photos/15487609/pexels-photo-15487609.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
    description:
      'Headphone over-ear com cancelamento de ruído adaptativo e 40h de bateria.',
    specs: {
      Tipo: 'Over-ear sem fio',
      Cancelamento: 'ANC adaptativo',
      Bateria: '40h',
      Conectividade: 'Bluetooth 5.3',
      Peso: '250g',
    },
    inStock: true,
  },
  {
    id: 'au-002',
    name: 'BudsFlow 3',
    brand: 'Sonara',
    category: 'audio',
    price: 599,
    rating: 4.4,
    reviewCount: 318,
    image:
      'https://images.pexels.com/photos/3585797/pexels-photo-3585797.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
    description:
      'Fones intra-auriculares compactos com case de carregamento e resistência à água.',
    specs: {
      Tipo: 'In-ear TWS',
      Bateria: '6h + 24h (case)',
      Resistência: 'IPX4',
      Conectividade: 'Bluetooth 5.2',
    },
    inStock: true,
    isNew: true,
  },
  {
    id: 'au-003',
    name: 'StageSound Mini',
    brand: 'Boomline',
    category: 'audio',
    price: 449,
    rating: 4.3,
    reviewCount: 156,
    image:
      'https://images.pexels.com/photos/13650608/pexels-photo-13650608.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
    description:
      'Caixa de som portátil à prova d´água com graves potentes e 12h de autonomia.',
    specs: {
      Potência: '30W RMS',
      Bateria: '12h',
      Resistência: 'IPX7',
      Conectividade: 'Bluetooth 5.0',
    },
    inStock: true,
  },
  {
    id: 'tv-001',
    name: 'VisionX 55 OLED',
    brand: 'Kaidon',
    category: 'tv',
    price: 4299,
    originalPrice: 4999,
    rating: 4.8,
    reviewCount: 189,
    image:
      'https://images.unsplash.com/photo-1611755489400-3c53602ab783?w=900&h=900&fit=crop&q=80',
    description:
      'Smart TV OLED 4K com HDR Dolby Vision e taxa de atualização de 120Hz para jogos.',
    specs: {
      Tela: '55" OLED 4K',
      HDR: 'Dolby Vision + HDR10+',
      'Taxa de atualização': '120Hz',
      'Smart OS': 'WebOS',
      Entradas: '4x HDMI 2.1',
    },
    inStock: true,
  },
  {
    id: 'tv-002',
    name: 'CrystalView 65 QLED',
    brand: 'Samtech',
    category: 'tv',
    price: 5799,
    rating: 4.6,
    reviewCount: 94,
    image:
      'https://images.unsplash.com/photo-1773867567704-6e39f26a5655?w=900&h=900&fit=crop&q=80',
    description:
      'TV QLED de grandes dimensões com brilho elevado e cores vibrantes para home theater.',
    specs: {
      Tela: '65" QLED 4K',
      HDR: 'HDR10+',
      'Taxa de atualização': '100Hz',
      'Smart OS': 'Tizen',
      Entradas: '4x HDMI',
    },
    inStock: true,
    isNew: true,
  },
  {
    id: 'gm-001',
    name: 'PlayStation 5 Vortex',
    brand: 'Sonara',
    category: 'gaming',
    price: 3999,
    rating: 4.9,
    reviewCount: 601,
    image:
      'https://images.unsplash.com/photo-1607853202273-797f1c22a38e?w=600&h=600&fit=crop',
    description:
      'Console de última geração com SSD ultrarrápido e suporte a jogos em 4K/120fps.',
    specs: {
      Armazenamento: '1TB SSD',
      Resolução: '4K 120fps',
      'Ray Tracing': 'Sim',
      Controle: 'DualSense incluso',
    },
    inStock: true,
  },
  {
    id: 'gm-002',
    name: 'ArcadeBox Series Z',
    brand: 'MicroHard',
    category: 'gaming',
    price: 3799,
    originalPrice: 4199,
    rating: 4.7,
    reviewCount: 342,
    image:
      'https://images.pexels.com/photos/7862390/pexels-photo-7862390.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
    description:
      'Potência bruta para os games mais exigentes, com Quick Resume e Game Pass compatível.',
    specs: {
      Armazenamento: '1TB SSD NVMe',
      Resolução: '4K 120fps',
      'Ray Tracing': 'Sim',
      Controle: 'Wireless incluso',
    },
    inStock: false,
  },
  {
    id: 'gm-003',
    name: 'ControlPad Elite',
    brand: 'MicroHard',
    category: 'gaming',
    price: 549,
    rating: 4.5,
    reviewCount: 210,
    image:
      'https://images.pexels.com/photos/30353205/pexels-photo-30353205.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
    description:
      'Controle sem fio com gatilhos ajustáveis, grips intercambiáveis e bateria de longa duração.',
    specs: {
      Conectividade: 'Bluetooth + USB-C',
      Bateria: '30h',
      Compatibilidade: 'PC, Console, Mobile',
    },
    inStock: true,
  },
  {
    id: 'we-001',
    name: 'FitPulse Watch 5',
    brand: 'Movantis',
    category: 'wearables',
    price: 1399,
    originalPrice: 1699,
    rating: 4.6,
    reviewCount: 275,
    image:
      'https://images.pexels.com/photos/18662969/pexels-photo-18662969.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
    description:
      'Smartwatch com monitoramento cardíaco 24h, GPS integrado e bateria de 7 dias.',
    specs: {
      Tela: '1.4" AMOLED',
      Bateria: '7 dias',
      Resistência: '5ATM',
      Sensores: 'Cardíaco, SpO2, GPS',
    },
    inStock: true,
    isNew: true,
  },
  {
    id: 'we-002',
    name: 'OrbitBand Air',
    brand: 'Goggle',
    category: 'wearables',
    price: 899,
    rating: 4.3,
    reviewCount: 132,
    image:
      'https://images.pexels.com/photos/18078985/pexels-photo-18078985.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
    description:
      'Pulseira inteligente leve e discreta, ideal para monitoramento de atividades no dia a dia.',
    specs: {
      Tela: '1.1" OLED',
      Bateria: '10 dias',
      Resistência: 'IP68',
      Sensores: 'Cardíaco, Sono, Passos',
    },
    inStock: true,
  },
]

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id)
}

export interface ProductFeature {
  title: string;
  desc: string;
  img?: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface ProductData {
  brandName: string;
  productName: string;
  subtitle: string;
  slogan: string;
  description: string;
  details: string;
  features: ProductFeature[];
  specs: ProductSpecification[];
  colors: ProductColor[];
  materials: string;
  configurations: string;
  lifestyleImg?: string;
  productImg?: string;
  logoUrl?: string;
}

export type LayoutType = 'a4' | '16:9';
export type LengthType = 'single' | 'double';
export type ThemeType = 'magazine' | 'tech' | 'nordic' | 'brutalist' | 'luxury';

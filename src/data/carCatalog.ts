import crossoverImg from '../assets/images/car_crossover_1797666230356.jpg';
import luxurySedanImg from '../assets/images/car_luxury_sedan_1797666230948.jpg';
import pickupImg from '../assets/images/car_pickup_1797666229629.jpg';
import sedanImg from '../assets/images/car_sedan_default_1797661053300.jpg';
import suvImg from '../assets/images/car_suv_4x4_1797666230043.jpg';
import type { Car } from '../types';

export type CarBodyType = 'sedan' | 'luxury_sedan' | 'suv' | 'crossover' | 'pickup';

export interface CarModelEntry {
  ar: string;
  en: string;
  body: CarBodyType;
  wikiTitle?: string;
}

export interface CarBrandEntry {
  id: string;
  ar: string;
  en: string;
  defaultBody: CarBodyType;
  models: CarModelEntry[];
}

export const BODY_TYPE_IMAGES: Record<CarBodyType, string> = {
  sedan: sedanImg,
  luxury_sedan: luxurySedanImg,
  suv: suvImg,
  crossover: crossoverImg,
  pickup: pickupImg,
};

export const CAR_YEARS: number[] = Array.from({ length: 2026 - 1990 + 1 }, (_, i) => 2026 - i);

export const CAR_BRANDS: CarBrandEntry[] = [
  {
    id: 'toyota',
    ar: 'تويوتا',
    en: 'Toyota',
    defaultBody: 'sedan',
    models: [
      { ar: 'لاندكروزر', en: 'Land Cruiser', body: 'suv', wikiTitle: 'Toyota Land Cruiser' },
      { ar: 'برادو', en: 'Land Cruiser Prado', body: 'suv', wikiTitle: 'Toyota Land Cruiser Prado' },
      { ar: 'هايلوكس', en: 'Hilux', body: 'pickup', wikiTitle: 'Toyota Hilux' },
      { ar: 'كامري', en: 'Camry', body: 'sedan', wikiTitle: 'Toyota Camry' },
      { ar: 'كورولا', en: 'Corolla', body: 'sedan', wikiTitle: 'Toyota Corolla' },
      { ar: 'يارس', en: 'Yaris', body: 'sedan', wikiTitle: 'Toyota Yaris' },
      { ar: 'راف فور', en: 'RAV4', body: 'crossover', wikiTitle: 'Toyota RAV4' },
      { ar: 'فورتشنر', en: 'Fortuner', body: 'suv', wikiTitle: 'Toyota Fortuner' },
      { ar: 'أفالون', en: 'Avalon', body: 'sedan', wikiTitle: 'Toyota Avalon' },
      { ar: 'شاص (لاندكروزر 70)', en: 'Land Cruiser 70', body: 'pickup', wikiTitle: 'Toyota Land Cruiser (J70)' },
      { ar: 'ربع (لاندكروزر 70)', en: 'Land Cruiser 70 Short', body: 'suv', wikiTitle: 'Toyota Land Cruiser (J70)' },
      { ar: 'سيكويا', en: 'Sequoia', body: 'suv', wikiTitle: 'Toyota Sequoia' },
      { ar: 'تندرا', en: 'Tundra', body: 'pickup', wikiTitle: 'Toyota Tundra' },
      { ar: 'إنوفا', en: 'Innova', body: 'crossover', wikiTitle: 'Toyota Innova' },
      { ar: 'هايس', en: 'HiAce', body: 'crossover', wikiTitle: 'Toyota HiAce' },
      { ar: 'كراون', en: 'Crown', body: 'luxury_sedan', wikiTitle: 'Toyota Crown' },
      { ar: 'كورولا كروس', en: 'Corolla Cross', body: 'crossover', wikiTitle: 'Toyota Corolla Cross' },
      { ar: 'رايز', en: 'Raize', body: 'crossover', wikiTitle: 'Toyota Raize' },
      { ar: 'أوربان كروزر', en: 'Urban Cruiser', body: 'crossover', wikiTitle: 'Toyota Urban Cruiser' },
      { ar: 'هايلاندر', en: 'Highlander', body: 'suv', wikiTitle: 'Toyota Highlander' },
    ],
  },
  {
    id: 'nissan',
    ar: 'نيسان',
    en: 'Nissan',
    defaultBody: 'sedan',
    models: [
      { ar: 'باترول', en: 'Patrol', body: 'suv', wikiTitle: 'Nissan Patrol' },
      { ar: 'إكس تريل', en: 'X-Trail', body: 'crossover', wikiTitle: 'Nissan X-Trail' },
      { ar: 'ألتيما', en: 'Altima', body: 'sedan', wikiTitle: 'Nissan Altima' },
      { ar: 'صني', en: 'Sunny', body: 'sedan', wikiTitle: 'Nissan Sunny' },
      { ar: 'نافارا', en: 'Navara', body: 'pickup', wikiTitle: 'Nissan Navara' },
      { ar: 'باثفايندر', en: 'Pathfinder', body: 'suv', wikiTitle: 'Nissan Pathfinder' },
      { ar: 'مكسيما', en: 'Maxima', body: 'sedan', wikiTitle: 'Nissan Maxima' },
      { ar: 'كيكس', en: 'Kicks', body: 'crossover', wikiTitle: 'Nissan Kicks' },
      { ar: 'أرمادا', en: 'Armada', body: 'suv', wikiTitle: 'Nissan Armada' },
      { ar: 'إكس تيرا', en: 'Xterra', body: 'suv', wikiTitle: 'Nissan Xterra' },
      { ar: 'سنترا', en: 'Sentra', body: 'sedan', wikiTitle: 'Nissan Sentra' },
      { ar: 'ددسن', en: 'Datsun Pickup', body: 'pickup', wikiTitle: 'Nissan Navara' },
      { ar: 'باترول سفاري', en: 'Patrol Safari', body: 'suv', wikiTitle: 'Nissan Patrol' },
      { ar: 'زي (Z)', en: 'Z', body: 'luxury_sedan', wikiTitle: 'Nissan Z (RZ34)' },
    ],
  },
  {
    id: 'hyundai',
    ar: 'هيونداي',
    en: 'Hyundai',
    defaultBody: 'sedan',
    models: [
      { ar: 'سوناتا', en: 'Sonata', body: 'sedan', wikiTitle: 'Hyundai Sonata' },
      { ar: 'إلنترا', en: 'Elantra', body: 'sedan', wikiTitle: 'Hyundai Elantra' },
      { ar: 'أكسنت', en: 'Accent', body: 'sedan', wikiTitle: 'Hyundai Accent' },
      { ar: 'توسان', en: 'Tucson', body: 'crossover', wikiTitle: 'Hyundai Tucson' },
      { ar: 'سانتافي', en: 'Santa Fe', body: 'suv', wikiTitle: 'Hyundai Santa Fe' },
      { ar: 'باليسيد', en: 'Palisade', body: 'suv', wikiTitle: 'Hyundai Palisade' },
      { ar: 'أزيرا', en: 'Azera', body: 'luxury_sedan', wikiTitle: 'Hyundai Grandeur' },
      { ar: 'كريتا', en: 'Creta', body: 'crossover', wikiTitle: 'Hyundai Creta' },
      { ar: 'كونا', en: 'Kona', body: 'crossover', wikiTitle: 'Hyundai Kona' },
      { ar: 'فينيو', en: 'Venue', body: 'crossover', wikiTitle: 'Hyundai Venue' },
      { ar: 'ستاريا', en: 'Staria', body: 'suv', wikiTitle: 'Hyundai Staria' },
      { ar: 'ألكسار', en: 'Alcazar', body: 'crossover', wikiTitle: 'Hyundai Alcazar' },
    ],
  },
  {
    id: 'kia',
    ar: 'كيا',
    en: 'Kia',
    defaultBody: 'sedan',
    models: [
      { ar: 'K5', en: 'K5', body: 'sedan', wikiTitle: 'Kia K5' },
      { ar: 'سبورتاج', en: 'Sportage', body: 'crossover', wikiTitle: 'Kia Sportage' },
      { ar: 'سورينتو', en: 'Sorento', body: 'suv', wikiTitle: 'Kia Sorento' },
      { ar: 'تيلورايد', en: 'Telluride', body: 'suv', wikiTitle: 'Kia Telluride' },
      { ar: 'سيراتو', en: 'Cerato', body: 'sedan', wikiTitle: 'Kia Forte' },
      { ar: 'بيجاس', en: 'Pegas', body: 'sedan', wikiTitle: 'Kia Pegas' },
      { ar: 'سيلتوس', en: 'Seltos', body: 'crossover', wikiTitle: 'Kia Seltos' },
      { ar: 'كرنفال', en: 'Carnival', body: 'suv', wikiTitle: 'Kia Carnival' },
      { ar: 'K8', en: 'K8', body: 'luxury_sedan', wikiTitle: 'Kia K8' },
      { ar: 'ريو', en: 'Rio', body: 'sedan', wikiTitle: 'Kia Rio' },
      { ar: 'سونيت', en: 'Sonet', body: 'crossover', wikiTitle: 'Kia Sonet' },
      { ar: 'ستينجر', en: 'Stinger', body: 'luxury_sedan', wikiTitle: 'Kia Stinger' },
    ],
  },
  {
    id: 'ford',
    ar: 'فورد',
    en: 'Ford',
    defaultBody: 'suv',
    models: [
      { ar: 'تورس', en: 'Taurus', body: 'sedan', wikiTitle: 'Ford Taurus' },
      { ar: 'إكسبلورر', en: 'Explorer', body: 'suv', wikiTitle: 'Ford Explorer' },
      { ar: 'إكسبيديشن', en: 'Expedition', body: 'suv', wikiTitle: 'Ford Expedition' },
      { ar: 'F-150', en: 'F-150', body: 'pickup', wikiTitle: 'Ford F-150' },
      { ar: 'رينجر', en: 'Ranger', body: 'pickup', wikiTitle: 'Ford Ranger' },
      { ar: 'إيدج', en: 'Edge', body: 'crossover', wikiTitle: 'Ford Edge' },
      { ar: 'إسكيب', en: 'Escape', body: 'crossover', wikiTitle: 'Ford Escape' },
      { ar: 'تيريتوري', en: 'Territory', body: 'crossover', wikiTitle: 'Ford Territory' },
      { ar: 'برونكو', en: 'Bronco', body: 'suv', wikiTitle: 'Ford Bronco' },
      { ar: 'موستانج', en: 'Mustang', body: 'luxury_sedan', wikiTitle: 'Ford Mustang' },
      { ar: 'كراون فيكتوريا', en: 'Crown Victoria', body: 'sedan', wikiTitle: 'Ford Crown Victoria' },
      { ar: 'إيفرست', en: 'Everest', body: 'suv', wikiTitle: 'Ford Everest' },
    ],
  },
  {
    id: 'chevrolet',
    ar: 'شفروليه',
    en: 'Chevrolet',
    defaultBody: 'suv',
    models: [
      { ar: 'تاهو', en: 'Tahoe', body: 'suv', wikiTitle: 'Chevrolet Tahoe' },
      { ar: 'سوبربان', en: 'Suburban', body: 'suv', wikiTitle: 'Chevrolet Suburban' },
      { ar: 'سيلفرادو', en: 'Silverado', body: 'pickup', wikiTitle: 'Chevrolet Silverado' },
      { ar: 'كابرس', en: 'Caprice', body: 'sedan', wikiTitle: 'Chevrolet Caprice' },
      { ar: 'ماليبو', en: 'Malibu', body: 'sedan', wikiTitle: 'Chevrolet Malibu' },
      { ar: 'كابتيفا', en: 'Captiva', body: 'crossover', wikiTitle: 'Chevrolet Captiva' },
      { ar: 'ترافيرس', en: 'Traverse', body: 'suv', wikiTitle: 'Chevrolet Traverse' },
      { ar: 'بليزر', en: 'Blazer', body: 'crossover', wikiTitle: 'Chevrolet Blazer' },
      { ar: 'تريل بليزر', en: 'Trailblazer', body: 'crossover', wikiTitle: 'Chevrolet Trailblazer' },
      { ar: 'جروف', en: 'Groove', body: 'crossover', wikiTitle: 'Chevrolet Groove' },
      { ar: 'كمارو', en: 'Camaro', body: 'luxury_sedan', wikiTitle: 'Chevrolet Camaro' },
      { ar: 'كورفيت', en: 'Corvette', body: 'luxury_sedan', wikiTitle: 'Chevrolet Corvette' },
    ],
  },
  {
    id: 'gmc',
    ar: 'جي إم سي',
    en: 'GMC',
    defaultBody: 'suv',
    models: [
      { ar: 'يوكن', en: 'Yukon', body: 'suv', wikiTitle: 'GMC Yukon' },
      { ar: 'يوكن XL', en: 'Yukon XL', body: 'suv', wikiTitle: 'GMC Yukon XL' },
      { ar: 'سييرا', en: 'Sierra', body: 'pickup', wikiTitle: 'GMC Sierra' },
      { ar: 'أكاديا', en: 'Acadia', body: 'crossover', wikiTitle: 'GMC Acadia' },
      { ar: 'تيرين', en: 'Terrain', body: 'crossover', wikiTitle: 'GMC Terrain' },
      { ar: 'كانيون', en: 'Canyon', body: 'pickup', wikiTitle: 'GMC Canyon' },
      { ar: 'همر EV', en: 'Hummer EV', body: 'suv', wikiTitle: 'GMC Hummer EV' },
    ],
  },
  {
    id: 'honda',
    ar: 'هوندا',
    en: 'Honda',
    defaultBody: 'sedan',
    models: [
      { ar: 'أكورد', en: 'Accord', body: 'sedan', wikiTitle: 'Honda Accord' },
      { ar: 'سيفيك', en: 'Civic', body: 'sedan', wikiTitle: 'Honda Civic' },
      { ar: 'CR-V', en: 'CR-V', body: 'crossover', wikiTitle: 'Honda CR-V' },
      { ar: 'بايلوت', en: 'Pilot', body: 'suv', wikiTitle: 'Honda Pilot' },
      { ar: 'HR-V', en: 'HR-V', body: 'crossover', wikiTitle: 'Honda HR-V' },
      { ar: 'ZR-V', en: 'ZR-V', body: 'crossover', wikiTitle: 'Honda ZR-V' },
      { ar: 'سيتي', en: 'City', body: 'sedan', wikiTitle: 'Honda City' },
      { ar: 'أوديسي', en: 'Odyssey', body: 'suv', wikiTitle: 'Honda Odyssey' },
    ],
  },
  {
    id: 'mazda',
    ar: 'مازدا',
    en: 'Mazda',
    defaultBody: 'sedan',
    models: [
      { ar: 'مازدا 6', en: 'Mazda6', body: 'sedan', wikiTitle: 'Mazda6' },
      { ar: 'مازدا 3', en: 'Mazda3', body: 'sedan', wikiTitle: 'Mazda3' },
      { ar: 'CX-5', en: 'CX-5', body: 'crossover', wikiTitle: 'Mazda CX-5' },
      { ar: 'CX-9', en: 'CX-9', body: 'suv', wikiTitle: 'Mazda CX-9' },
      { ar: 'CX-90', en: 'CX-90', body: 'suv', wikiTitle: 'Mazda CX-90' },
      { ar: 'CX-30', en: 'CX-30', body: 'crossover', wikiTitle: 'Mazda CX-30' },
      { ar: 'CX-3', en: 'CX-3', body: 'crossover', wikiTitle: 'Mazda CX-3' },
      { ar: 'BT-50', en: 'BT-50', body: 'pickup', wikiTitle: 'Mazda BT-50' },
    ],
  },
  {
    id: 'mitsubishi',
    ar: 'ميتسوبيشي',
    en: 'Mitsubishi',
    defaultBody: 'suv',
    models: [
      { ar: 'باجيرو', en: 'Pajero', body: 'suv', wikiTitle: 'Mitsubishi Pajero' },
      { ar: 'مونتيرو سبورت', en: 'Pajero Sport', body: 'suv', wikiTitle: 'Mitsubishi Pajero Sport' },
      { ar: 'أوتلاندر', en: 'Outlander', body: 'crossover', wikiTitle: 'Mitsubishi Outlander' },
      { ar: 'L200', en: 'L200', body: 'pickup', wikiTitle: 'Mitsubishi Triton' },
      { ar: 'إكليبس كروس', en: 'Eclipse Cross', body: 'crossover', wikiTitle: 'Mitsubishi Eclipse Cross' },
      { ar: 'ASX', en: 'ASX', body: 'crossover', wikiTitle: 'Mitsubishi ASX' },
      { ar: 'أتراج', en: 'Attrage', body: 'sedan', wikiTitle: 'Mitsubishi Attrage' },
      { ar: 'إكسباندر', en: 'Xpander', body: 'crossover', wikiTitle: 'Mitsubishi Xpander' },
    ],
  },
  {
    id: 'lexus',
    ar: 'لكزس',
    en: 'Lexus',
    defaultBody: 'luxury_sedan',
    models: [
      { ar: 'LX', en: 'LX', body: 'suv', wikiTitle: 'Lexus LX' },
      { ar: 'GX', en: 'GX', body: 'suv', wikiTitle: 'Lexus GX' },
      { ar: 'RX', en: 'RX', body: 'crossover', wikiTitle: 'Lexus RX' },
      { ar: 'NX', en: 'NX', body: 'crossover', wikiTitle: 'Lexus NX' },
      { ar: 'ES', en: 'ES', body: 'luxury_sedan', wikiTitle: 'Lexus ES' },
      { ar: 'LS', en: 'LS', body: 'luxury_sedan', wikiTitle: 'Lexus LS' },
      { ar: 'IS', en: 'IS', body: 'luxury_sedan', wikiTitle: 'Lexus IS' },
      { ar: 'UX', en: 'UX', body: 'crossover', wikiTitle: 'Lexus UX' },
      { ar: 'TX', en: 'TX', body: 'suv', wikiTitle: 'Lexus TX' },
    ],
  },
  {
    id: 'mercedes',
    ar: 'مرسيدس',
    en: 'Mercedes-Benz',
    defaultBody: 'luxury_sedan',
    models: [
      { ar: 'S-Class', en: 'S-Class', body: 'luxury_sedan', wikiTitle: 'Mercedes-Benz S-Class' },
      { ar: 'E-Class', en: 'E-Class', body: 'luxury_sedan', wikiTitle: 'Mercedes-Benz E-Class' },
      { ar: 'C-Class', en: 'C-Class', body: 'luxury_sedan', wikiTitle: 'Mercedes-Benz C-Class' },
      { ar: 'A-Class', en: 'A-Class', body: 'luxury_sedan', wikiTitle: 'Mercedes-Benz A-Class' },
      { ar: 'CLA', en: 'CLA', body: 'luxury_sedan', wikiTitle: 'Mercedes-Benz CLA' },
      { ar: 'G-Class', en: 'G-Class', body: 'suv', wikiTitle: 'Mercedes-Benz G-Class' },
      { ar: 'GLS', en: 'GLS', body: 'suv', wikiTitle: 'Mercedes-Benz GLS' },
      { ar: 'GLE', en: 'GLE', body: 'suv', wikiTitle: 'Mercedes-Benz GLE' },
      { ar: 'GLC', en: 'GLC', body: 'crossover', wikiTitle: 'Mercedes-Benz GLC' },
      { ar: 'GLA', en: 'GLA', body: 'crossover', wikiTitle: 'Mercedes-Benz GLA' },
      { ar: 'EQS', en: 'EQS', body: 'luxury_sedan', wikiTitle: 'Mercedes-Benz EQS' },
    ],
  },
  {
    id: 'bmw',
    ar: 'بي إم دبليو',
    en: 'BMW',
    defaultBody: 'luxury_sedan',
    models: [
      { ar: 'الفئة السابعة', en: '7 Series', body: 'luxury_sedan', wikiTitle: 'BMW 7 Series' },
      { ar: 'الفئة الخامسة', en: '5 Series', body: 'luxury_sedan', wikiTitle: 'BMW 5 Series' },
      { ar: 'الفئة الثالثة', en: '3 Series', body: 'luxury_sedan', wikiTitle: 'BMW 3 Series' },
      { ar: 'X7', en: 'X7', body: 'suv', wikiTitle: 'BMW X7' },
      { ar: 'X6', en: 'X6', body: 'suv', wikiTitle: 'BMW X6' },
      { ar: 'X5', en: 'X5', body: 'suv', wikiTitle: 'BMW X5' },
      { ar: 'X4', en: 'X4', body: 'crossover', wikiTitle: 'BMW X4' },
      { ar: 'X3', en: 'X3', body: 'crossover', wikiTitle: 'BMW X3' },
      { ar: 'X1', en: 'X1', body: 'crossover', wikiTitle: 'BMW X1' },
      { ar: 'M3', en: 'M3', body: 'luxury_sedan', wikiTitle: 'BMW M3' },
      { ar: 'M4', en: 'M4', body: 'luxury_sedan', wikiTitle: 'BMW M4' },
      { ar: 'iX', en: 'iX', body: 'suv', wikiTitle: 'BMW iX' },
    ],
  },
  {
    id: 'audi',
    ar: 'أودي',
    en: 'Audi',
    defaultBody: 'luxury_sedan',
    models: [
      { ar: 'A8', en: 'A8', body: 'luxury_sedan', wikiTitle: 'Audi A8' },
      { ar: 'A6', en: 'A6', body: 'luxury_sedan', wikiTitle: 'Audi A6' },
      { ar: 'A4', en: 'A4', body: 'luxury_sedan', wikiTitle: 'Audi A4' },
      { ar: 'A3', en: 'A3', body: 'luxury_sedan', wikiTitle: 'Audi A3' },
      { ar: 'Q8', en: 'Q8', body: 'suv', wikiTitle: 'Audi Q8' },
      { ar: 'Q7', en: 'Q7', body: 'suv', wikiTitle: 'Audi Q7' },
      { ar: 'Q5', en: 'Q5', body: 'crossover', wikiTitle: 'Audi Q5' },
      { ar: 'Q3', en: 'Q3', body: 'crossover', wikiTitle: 'Audi Q3' },
      { ar: 'RS6', en: 'RS6', body: 'luxury_sedan', wikiTitle: 'Audi RS 6' },
    ],
  },
  {
    id: 'jeep',
    ar: 'جيب',
    en: 'Jeep',
    defaultBody: 'suv',
    models: [
      { ar: 'رانجلر', en: 'Wrangler', body: 'suv', wikiTitle: 'Jeep Wrangler' },
      { ar: 'جراند شيروكي', en: 'Grand Cherokee', body: 'suv', wikiTitle: 'Jeep Grand Cherokee' },
      { ar: 'شيروكي', en: 'Cherokee', body: 'crossover', wikiTitle: 'Jeep Cherokee' },
      { ar: 'جلاديتور', en: 'Gladiator', body: 'pickup', wikiTitle: 'Jeep Gladiator' },
      { ar: 'كومباس', en: 'Compass', body: 'crossover', wikiTitle: 'Jeep Compass' },
      { ar: 'رينيجيد', en: 'Renegade', body: 'crossover', wikiTitle: 'Jeep Renegade' },
      { ar: 'واجونير', en: 'Wagoneer', body: 'suv', wikiTitle: 'Jeep Wagoneer' },
    ],
  },
  {
    id: 'dodge',
    ar: 'دودج',
    en: 'Dodge',
    defaultBody: 'luxury_sedan',
    models: [
      { ar: 'تشارجر', en: 'Charger', body: 'luxury_sedan', wikiTitle: 'Dodge Charger' },
      { ar: 'تشالنجر', en: 'Challenger', body: 'luxury_sedan', wikiTitle: 'Dodge Challenger' },
      { ar: 'دورانجو', en: 'Durango', body: 'suv', wikiTitle: 'Dodge Durango' },
      { ar: 'هورنت', en: 'Hornet', body: 'crossover', wikiTitle: 'Dodge Hornet' },
    ],
  },
  {
    id: 'ram',
    ar: 'رام',
    en: 'Ram',
    defaultBody: 'pickup',
    models: [
      { ar: 'رام 1500', en: '1500', body: 'pickup', wikiTitle: 'Ram 1500' },
      { ar: 'رام 2500', en: '2500', body: 'pickup', wikiTitle: 'Ram pickup' },
      { ar: 'رام 3500', en: '3500', body: 'pickup', wikiTitle: 'Ram pickup' },
      { ar: 'TRX', en: 'TRX', body: 'pickup', wikiTitle: 'Ram 1500 TRX' },
    ],
  },
  {
    id: 'isuzu',
    ar: 'إيسوزو',
    en: 'Isuzu',
    defaultBody: 'pickup',
    models: [
      { ar: 'دي ماكس', en: 'D-Max', body: 'pickup', wikiTitle: 'Isuzu D-Max' },
      { ar: 'إم يو إكس', en: 'MU-X', body: 'suv', wikiTitle: 'Isuzu MU-X' },
    ],
  },
  {
    id: 'suzuki',
    ar: 'سوزوكي',
    en: 'Suzuki',
    defaultBody: 'crossover',
    models: [
      { ar: 'جيمني', en: 'Jimny', body: 'suv', wikiTitle: 'Suzuki Jimny' },
      { ar: 'جراند فيتارا', en: 'Grand Vitara', body: 'crossover', wikiTitle: 'Suzuki Vitara' },
      { ar: 'سويفت', en: 'Swift', body: 'sedan', wikiTitle: 'Suzuki Swift' },
      { ar: 'ديزاير', en: 'Dzire', body: 'sedan', wikiTitle: 'Suzuki Dzire' },
      { ar: 'بالينو', en: 'Baleno', body: 'sedan', wikiTitle: 'Suzuki Baleno' },
      { ar: 'إرتيجا', en: 'Ertiga', body: 'crossover', wikiTitle: 'Suzuki Ertiga' },
      { ar: 'سياز', en: 'Ciaz', body: 'sedan', wikiTitle: 'Suzuki Ciaz' },
      { ar: 'فرونكس', en: 'Fronx', body: 'crossover', wikiTitle: 'Suzuki Fronx' },
    ],
  },
  {
    id: 'changan',
    ar: 'شانجان',
    en: 'Changan',
    defaultBody: 'crossover',
    models: [
      { ar: 'CS95', en: 'CS95', body: 'suv', wikiTitle: 'Changan CS95' },
      { ar: 'CS85', en: 'CS85', body: 'crossover', wikiTitle: 'Changan CS85' },
      { ar: 'CS75 Plus', en: 'CS75 Plus', body: 'crossover', wikiTitle: 'Changan CS75' },
      { ar: 'CS35 Plus', en: 'CS35 Plus', body: 'crossover', wikiTitle: 'Changan CS35' },
      { ar: 'UNI-K', en: 'UNI-K', body: 'crossover', wikiTitle: 'Changan UNI-K' },
      { ar: 'UNI-T', en: 'UNI-T', body: 'crossover', wikiTitle: 'Changan UNI-T' },
      { ar: 'UNI-V', en: 'UNI-V', body: 'sedan', wikiTitle: 'Changan UNI-V' },
      { ar: 'إيدو بلس', en: 'Eado Plus', body: 'sedan', wikiTitle: 'Changan Eado' },
      { ar: 'ألسفين', en: 'Alsvin', body: 'sedan', wikiTitle: 'Changan Alsvin' },
      { ar: 'هنتر', en: 'Hunter', body: 'pickup', wikiTitle: 'Changan Hunter' },
    ],
  },
  {
    id: 'haval',
    ar: 'هافال',
    en: 'Haval',
    defaultBody: 'crossover',
    models: [
      { ar: 'H6', en: 'H6', body: 'crossover', wikiTitle: 'Haval H6' },
      { ar: 'جوليان', en: 'Jolion', body: 'crossover', wikiTitle: 'Haval Jolion' },
      { ar: 'دارجو', en: 'Dargo', body: 'suv', wikiTitle: 'Haval Dargo' },
      { ar: 'H9', en: 'H9', body: 'suv', wikiTitle: 'Haval H9' },
      { ar: 'تانك 300', en: 'Tank 300', body: 'suv', wikiTitle: 'Tank 300' },
      { ar: 'تانك 500', en: 'Tank 500', body: 'suv', wikiTitle: 'Tank 500' },
    ],
  },
  {
    id: 'geely',
    ar: 'جيلي',
    en: 'Geely',
    defaultBody: 'crossover',
    models: [
      { ar: 'مونجارو', en: 'Monjaro', body: 'suv', wikiTitle: 'Geely Xingyue L' },
      { ar: 'توجيلا', en: 'Tugella', body: 'crossover', wikiTitle: 'Geely Xingyue' },
      { ar: 'كولراي', en: 'Coolray', body: 'crossover', wikiTitle: 'Geely Binyue' },
      { ar: 'إمجراند', en: 'Emgrand', body: 'sedan', wikiTitle: 'Geely Emgrand' },
      { ar: 'أوكافانجو', en: 'Okavango', body: 'suv', wikiTitle: 'Geely Haoyue' },
      { ar: 'أزكارا', en: 'Azkarra', body: 'crossover', wikiTitle: 'Geely Boyue' },
      { ar: 'ستار راي', en: 'Starray', body: 'crossover', wikiTitle: 'Geely Boyue L' },
      { ar: 'بريفيس', en: 'Preface', body: 'sedan', wikiTitle: 'Geely Xingrui' },
    ],
  },
  {
    id: 'mg',
    ar: 'إم جي',
    en: 'MG',
    defaultBody: 'sedan',
    models: [
      { ar: 'MG RX8', en: 'RX8', body: 'suv', wikiTitle: 'Roewe RX8' },
      { ar: 'MG RX5', en: 'RX5', body: 'crossover', wikiTitle: 'Roewe RX5' },
      { ar: 'MG ZS', en: 'ZS', body: 'crossover', wikiTitle: 'MG ZS' },
      { ar: 'MG HS', en: 'HS', body: 'crossover', wikiTitle: 'MG HS' },
      { ar: 'MG 5', en: '5', body: 'sedan', wikiTitle: 'MG 5' },
      { ar: 'MG 6', en: '6', body: 'sedan', wikiTitle: 'MG 6' },
      { ar: 'MG GT', en: 'GT', body: 'sedan', wikiTitle: 'MG GT' },
      { ar: 'MG One', en: 'One', body: 'crossover', wikiTitle: 'MG One' },
      { ar: 'MG T60', en: 'T60', body: 'pickup', wikiTitle: 'Maxus T60' },
    ],
  },
  {
    id: 'genesis',
    ar: 'جينيسيس',
    en: 'Genesis',
    defaultBody: 'luxury_sedan',
    models: [
      { ar: 'G90', en: 'G90', body: 'luxury_sedan', wikiTitle: 'Genesis G90' },
      { ar: 'G80', en: 'G80', body: 'luxury_sedan', wikiTitle: 'Genesis G80' },
      { ar: 'G70', en: 'G70', body: 'luxury_sedan', wikiTitle: 'Genesis G70' },
      { ar: 'GV80', en: 'GV80', body: 'suv', wikiTitle: 'Genesis GV80' },
      { ar: 'GV70', en: 'GV70', body: 'crossover', wikiTitle: 'Genesis GV70' },
    ],
  },
  {
    id: 'volkswagen',
    ar: 'فولكس فاجن',
    en: 'Volkswagen',
    defaultBody: 'crossover',
    models: [
      { ar: 'تيجوان', en: 'Tiguan', body: 'crossover', wikiTitle: 'Volkswagen Tiguan' },
      { ar: 'طوارق', en: 'Touareg', body: 'suv', wikiTitle: 'Volkswagen Touareg' },
      { ar: 'تيرامونت', en: 'Teramont', body: 'suv', wikiTitle: 'Volkswagen Atlas' },
      { ar: 'جولف', en: 'Golf', body: 'sedan', wikiTitle: 'Volkswagen Golf' },
      { ar: 'باسات', en: 'Passat', body: 'sedan', wikiTitle: 'Volkswagen Passat' },
      { ar: 'جيتا', en: 'Jetta', body: 'sedan', wikiTitle: 'Volkswagen Jetta' },
      { ar: 'ID.4', en: 'ID.4', body: 'crossover', wikiTitle: 'Volkswagen ID.4' },
    ],
  },
  {
    id: 'porsche',
    ar: 'بورش',
    en: 'Porsche',
    defaultBody: 'luxury_sedan',
    models: [
      { ar: 'كايين', en: 'Cayenne', body: 'suv', wikiTitle: 'Porsche Cayenne' },
      { ar: 'ماكان', en: 'Macan', body: 'crossover', wikiTitle: 'Porsche Macan' },
      { ar: 'باناميرا', en: 'Panamera', body: 'luxury_sedan', wikiTitle: 'Porsche Panamera' },
      { ar: '911', en: '911', body: 'luxury_sedan', wikiTitle: 'Porsche 911' },
      { ar: 'تايكان', en: 'Taycan', body: 'luxury_sedan', wikiTitle: 'Porsche Taycan' },
    ],
  },
  {
    id: 'landrover',
    ar: 'لاند روفر',
    en: 'Land Rover',
    defaultBody: 'suv',
    models: [
      { ar: 'رنج روفر', en: 'Range Rover', body: 'suv', wikiTitle: 'Range Rover' },
      { ar: 'رنج روفر سبورت', en: 'Range Rover Sport', body: 'suv', wikiTitle: 'Range Rover Sport' },
      { ar: 'ديفندر', en: 'Defender', body: 'suv', wikiTitle: 'Land Rover Defender' },
      { ar: 'ديسكفري', en: 'Discovery', body: 'suv', wikiTitle: 'Land Rover Discovery' },
      { ar: 'إيفوك', en: 'Range Rover Evoque', body: 'crossover', wikiTitle: 'Range Rover Evoque' },
      { ar: 'فيلار', en: 'Range Rover Velar', body: 'crossover', wikiTitle: 'Range Rover Velar' },
    ],
  },
  {
    id: 'subaru',
    ar: 'سوبارو',
    en: 'Subaru',
    defaultBody: 'crossover',
    models: [
      { ar: 'فورستر', en: 'Forester', body: 'crossover', wikiTitle: 'Subaru Forester' },
      { ar: 'أوت باك', en: 'Outback', body: 'crossover', wikiTitle: 'Subaru Outback' },
      { ar: 'كروستريك', en: 'Crosstrek', body: 'crossover', wikiTitle: 'Subaru Crosstrek' },
      { ar: 'WRX', en: 'WRX', body: 'sedan', wikiTitle: 'Subaru WRX' },
    ],
  },
  {
    id: 'volvo',
    ar: 'فولفو',
    en: 'Volvo',
    defaultBody: 'luxury_sedan',
    models: [
      { ar: 'XC90', en: 'XC90', body: 'suv', wikiTitle: 'Volvo XC90' },
      { ar: 'XC60', en: 'XC60', body: 'crossover', wikiTitle: 'Volvo XC60' },
      { ar: 'XC40', en: 'XC40', body: 'crossover', wikiTitle: 'Volvo XC40' },
      { ar: 'S90', en: 'S90', body: 'luxury_sedan', wikiTitle: 'Volvo S90' },
      { ar: 'S60', en: 'S60', body: 'luxury_sedan', wikiTitle: 'Volvo S60' },
    ],
  },
  {
    id: 'tesla',
    ar: 'تسلا',
    en: 'Tesla',
    defaultBody: 'luxury_sedan',
    models: [
      { ar: 'Model 3', en: 'Model 3', body: 'luxury_sedan', wikiTitle: 'Tesla Model 3' },
      { ar: 'Model Y', en: 'Model Y', body: 'crossover', wikiTitle: 'Tesla Model Y' },
      { ar: 'Model S', en: 'Model S', body: 'luxury_sedan', wikiTitle: 'Tesla Model S' },
      { ar: 'Model X', en: 'Model X', body: 'suv', wikiTitle: 'Tesla Model X' },
      { ar: 'سايبر تراك', en: 'Cybertruck', body: 'pickup', wikiTitle: 'Tesla Cybertruck' },
    ],
  },
  {
    id: 'chery',
    ar: 'شيري',
    en: 'Chery',
    defaultBody: 'crossover',
    models: [
      { ar: 'تيجو 8 برو', en: 'Tiggo 8 Pro', body: 'suv', wikiTitle: 'Chery Tiggo 8' },
      { ar: 'تيجو 7 برو', en: 'Tiggo 7 Pro', body: 'crossover', wikiTitle: 'Chery Tiggo 7' },
      { ar: 'تيجو 4 برو', en: 'Tiggo 4 Pro', body: 'crossover', wikiTitle: 'Chery Tiggo 5x' },
      { ar: 'تيجو 2 برو', en: 'Tiggo 2 Pro', body: 'crossover', wikiTitle: 'Chery Tiggo 3x' },
      { ar: 'أريزو 6', en: 'Arrizo 6', body: 'sedan', wikiTitle: 'Chery Arrizo 5' },
      { ar: 'أريزو 8', en: 'Arrizo 8', body: 'sedan', wikiTitle: 'Chery Arrizo 8' },
    ],
  },
  {
    id: 'jetour',
    ar: 'جيتور',
    en: 'Jetour',
    defaultBody: 'suv',
    models: [
      { ar: 'T2', en: 'T2', body: 'suv', wikiTitle: 'Jetour Traveller' },
      { ar: 'داشينج', en: 'Dashing', body: 'crossover', wikiTitle: 'Jetour Dashing' },
      { ar: 'X70 Plus', en: 'X70 Plus', body: 'suv', wikiTitle: 'Jetour X70' },
      { ar: 'X90 Plus', en: 'X90 Plus', body: 'suv', wikiTitle: 'Jetour X90' },
    ],
  },
  {
    id: 'peugeot',
    ar: 'بيجو',
    en: 'Peugeot',
    defaultBody: 'crossover',
    models: [
      { ar: '3008', en: '3008', body: 'crossover', wikiTitle: 'Peugeot 3008' },
      { ar: '5008', en: '5008', body: 'suv', wikiTitle: 'Peugeot 5008' },
      { ar: '2008', en: '2008', body: 'crossover', wikiTitle: 'Peugeot 2008' },
      { ar: '508', en: '508', body: 'sedan', wikiTitle: 'Peugeot 508' },
      { ar: 'لاندتريك', en: 'Landtrek', body: 'pickup', wikiTitle: 'Peugeot Landtrek' },
    ],
  },
  {
    id: 'renault',
    ar: 'رينو',
    en: 'Renault',
    defaultBody: 'crossover',
    models: [
      { ar: 'كوليوس', en: 'Koleos', body: 'crossover', wikiTitle: 'Renault Koleos' },
      { ar: 'داستر', en: 'Duster', body: 'crossover', wikiTitle: 'Dacia Duster' },
      { ar: 'ميجان', en: 'Megane', body: 'sedan', wikiTitle: 'Renault Mégane' },
      { ar: 'تاليسمان', en: 'Talisman', body: 'sedan', wikiTitle: 'Renault Talisman' },
      { ar: 'سيمبول', en: 'Symbol', body: 'sedan', wikiTitle: 'Renault Symbol' },
    ],
  },
  {
    id: 'cadillac',
    ar: 'كاديلاك',
    en: 'Cadillac',
    defaultBody: 'suv',
    models: [
      { ar: 'إسكاليد', en: 'Escalade', body: 'suv', wikiTitle: 'Cadillac Escalade' },
      { ar: 'XT6', en: 'XT6', body: 'suv', wikiTitle: 'Cadillac XT6' },
      { ar: 'XT5', en: 'XT5', body: 'crossover', wikiTitle: 'Cadillac XT5' },
      { ar: 'CT5', en: 'CT5', body: 'luxury_sedan', wikiTitle: 'Cadillac CT5' },
    ],
  },
  {
    id: 'lincoln',
    ar: 'لينكولن',
    en: 'Lincoln',
    defaultBody: 'suv',
    models: [
      { ar: 'نافيجيتور', en: 'Navigator', body: 'suv', wikiTitle: 'Lincoln Navigator' },
      { ar: 'أفياتور', en: 'Aviator', body: 'suv', wikiTitle: 'Lincoln Aviator' },
      { ar: 'نوتيلوس', en: 'Nautilus', body: 'crossover', wikiTitle: 'Lincoln Nautilus' },
    ],
  },
  {
    id: 'infiniti',
    ar: 'إنفينيتي',
    en: 'Infiniti',
    defaultBody: 'suv',
    models: [
      { ar: 'QX80', en: 'QX80', body: 'suv', wikiTitle: 'Infiniti QX80' },
      { ar: 'QX60', en: 'QX60', body: 'suv', wikiTitle: 'Infiniti QX60' },
      { ar: 'QX55', en: 'QX55', body: 'crossover', wikiTitle: 'Infiniti QX55' },
      { ar: 'Q50', en: 'Q50', body: 'luxury_sedan', wikiTitle: 'Infiniti Q50' },
    ],
  },
  {
    id: 'baic',
    ar: 'بايك',
    en: 'BAIC',
    defaultBody: 'suv',
    models: [
      { ar: 'BJ40', en: 'BJ40', body: 'suv', wikiTitle: 'Beijing BJ40' },
      { ar: 'BJ60', en: 'BJ60', body: 'suv', wikiTitle: 'Beijing BJ60' },
      { ar: 'X55', en: 'X55', body: 'crossover', wikiTitle: 'Beijing X5' },
      { ar: 'X7', en: 'X7', body: 'crossover', wikiTitle: 'Beijing X7' },
    ],
  },
  {
    id: 'gwm',
    ar: 'جريت وول',
    en: 'Great Wall',
    defaultBody: 'pickup',
    models: [
      { ar: 'باور Poer', en: 'Poer', body: 'pickup', wikiTitle: 'Great Wall Pao' },
      { ar: 'وينجل 7', en: 'Wingle 7', body: 'pickup', wikiTitle: 'Great Wall Wingle' },
    ],
  },
  {
    id: 'mini',
    ar: 'ميني',
    en: 'MINI',
    defaultBody: 'crossover',
    models: [
      { ar: 'كوبر', en: 'Cooper', body: 'sedan', wikiTitle: 'Mini Hatch' },
      { ar: 'كانتري مان', en: 'Countryman', body: 'crossover', wikiTitle: 'Mini Countryman' },
    ],
  },
  {
    id: 'bentley',
    ar: 'بنتلي',
    en: 'Bentley',
    defaultBody: 'luxury_sedan',
    models: [
      { ar: 'بينتايجا', en: 'Bentayga', body: 'suv', wikiTitle: 'Bentley Bentayga' },
      { ar: 'فلاينج سبور', en: 'Flying Spur', body: 'luxury_sedan', wikiTitle: 'Bentley Flying Spur' },
      { ar: 'كونتيننتال GT', en: 'Continental GT', body: 'luxury_sedan', wikiTitle: 'Bentley Continental GT' },
    ],
  },
  {
    id: 'rollsroyce',
    ar: 'رولز رويس',
    en: 'Rolls-Royce',
    defaultBody: 'luxury_sedan',
    models: [
      { ar: 'كولينان', en: 'Cullinan', body: 'suv', wikiTitle: 'Rolls-Royce Cullinan' },
      { ar: 'جوست', en: 'Ghost', body: 'luxury_sedan', wikiTitle: 'Rolls-Royce Ghost' },
      { ar: 'فانتوم', en: 'Phantom', body: 'luxury_sedan', wikiTitle: 'Rolls-Royce Phantom' },
    ],
  },
];

export function findBrandEntry(brandName?: string): CarBrandEntry | undefined {
  if (!brandName) return undefined;
  const q = brandName.trim().toLowerCase();
  return CAR_BRANDS.find(
    (b) =>
      b.ar.toLowerCase() === q ||
      b.en.toLowerCase() === q ||
      `${b.ar} ${b.en}`.toLowerCase() === q,
  );
}

export function findModelEntry(
  brandEntry: CarBrandEntry | undefined,
  modelName?: string,
): CarModelEntry | undefined {
  if (!brandEntry || !modelName) return undefined;
  const q = modelName.trim().toLowerCase();
  return brandEntry.models.find(
    (m) => m.ar.toLowerCase() === q || m.en.toLowerCase() === q,
  );
}

export function getFallbackImageForCar(car: Pick<Car, 'brand' | 'modelName' | 'model' | 'name'>): string {
  const brand = findBrandEntry(car.brand);
  const model = findModelEntry(brand, car.modelName);
  if (model) return BODY_TYPE_IMAGES[model.body];
  if (brand) return BODY_TYPE_IMAGES[brand.defaultBody];

  // Heuristic match for older cars created before brand/model dropdowns existed
  const text = `${car.name} ${car.model}`.toLowerCase();
  for (const b of CAR_BRANDS) {
    for (const m of b.models) {
      if (text.includes(m.ar.toLowerCase()) || text.includes(m.en.toLowerCase())) {
        return BODY_TYPE_IMAGES[m.body];
      }
    }
    if (text.includes(b.ar.toLowerCase()) || text.includes(b.en.toLowerCase())) {
      return BODY_TYPE_IMAGES[b.defaultBody];
    }
  }
  return sedanImg;
}

export function resolveCarDisplayImage(
  car: Pick<Car, 'brand' | 'modelName' | 'model' | 'name' | 'autoPhotoUrl'>,
  customPhotoUrl?: string | null,
): string {
  if (customPhotoUrl) return customPhotoUrl;
  if (car.autoPhotoUrl) return car.autoPhotoUrl;
  return getFallbackImageForCar(car);
}

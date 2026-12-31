import sample from './sample.json';
import photo1 from '../../../../assets/products/1.webp';
import photo2 from '../../../../assets/products/2.webp';
import photo3 from '../../../../assets/products/3.webp';
import photo4 from '../../../../assets/products/4.webp';
import photo5 from '../../../../assets/products/5.webp';
import photo6 from '../../../../assets/products/6.webp';
import photo7 from '../../../../assets/products/7.webp';
import photo8 from '../../../../assets/products/8.webp';
import photo9 from '../../../../assets/products/9.webp';
import photo10 from '../../../../assets/products/10.webp';
import photo11 from '../../../../assets/products/11.webp';
import photo12 from '../../../../assets/products/12.webp';
import photo13 from '../../../../assets/products/13.webp';
import photo14 from '../../../../assets/products/14.webp';
import photo15 from '../../../../assets/products/15.webp';
import photo16 from '../../../../assets/products/16.webp';
import photo17 from '../../../../assets/products/17.webp';
import photo18 from '../../../../assets/products/18.webp';
import photo19 from '../../../../assets/products/19.webp';
import photo20 from '../../../../assets/products/20.webp';
import photo21 from '../../../../assets/products/21.webp';
import photo22 from '../../../../assets/products/22.webp';
import photo23 from '../../../../assets/products/23.webp';
import photo24 from '../../../../assets/products/24.webp';
import photo25 from '../../../../assets/products/25.webp';
import photo26 from '../../../../assets/products/26.webp';
import photo27 from '../../../../assets/products/27.webp';
import photo28 from '../../../../assets/products/28.webp';
import photo29 from '../../../../assets/products/29.webp';
import photo30 from '../../../../assets/products/30.webp';
import photo31 from '../../../../assets/products/31.webp';
import photo32 from '../../../../assets/products/32.webp';
import photo33 from '../../../../assets/products/33.webp';
import photo34 from '../../../../assets/products/34.webp';
import photo35 from '../../../../assets/products/35.webp';
import photo36 from '../../../../assets/products/36.webp';
import photo37 from '../../../../assets/products/37.webp';
import photo38 from '../../../../assets/products/38.webp';
import photo39 from '../../../../assets/products/39.webp';
import photo40 from '../../../../assets/products/40.webp';

export const photos: Readonly<Record<string, number>> = {
  '1': photo1,
  '2': photo2,
  '3': photo3,
  '4': photo4,
  '5': photo5,
  '6': photo6,
  '7': photo7,
  '8': photo8,
  '9': photo9,
  '10': photo10,
  '11': photo11,
  '12': photo12,
  '13': photo13,
  '14': photo14,
  '15': photo15,
  '16': photo16,
  '17': photo17,
  '18': photo18,
  '19': photo19,
  '20': photo20,
  '21': photo21,
  '22': photo22,
  '23': photo23,
  '24': photo24,
  '25': photo25,
  '26': photo26,
  '27': photo27,
  '28': photo28,
  '29': photo29,
  '30': photo30,
  '31': photo31,
  '32': photo32,
  '33': photo33,
  '34': photo34,
  '35': photo35,
  '36': photo36,
  '37': photo37,
  '38': photo38,
  '39': photo39,
  '40': photo40,
};
const originals = new Map(sample.map((p) => [p.image, p]));
export function productImage(url: string, name: string) {
  const match = originals.get(url);
  if (match?.name === name) return photos[match.id];
  return /^https?:\/\//.test(url) ? url : undefined;
}

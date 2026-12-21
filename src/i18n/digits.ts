// Rakam biçimi: 123 ya da ١٢٣. Çizimlerdeki ve metinlerdeki bütün rakamlar buradan geçer.
let arab = false;
export const setArabDigits = (v: boolean) => { arab = v; };
export const isArabDigits = () => arab;
export const D = (x: string | number): string => (arab ? String(x).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]) : String(x));

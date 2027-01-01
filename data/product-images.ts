/**
 * У товаров бэкенда нет поля с изображением (см. types/api.ts). Для товаров
 * демо-каталога есть иллюстрация с именем по slug, для остальных она подбирается
 * по названию. Без совпадения карточка показывает заглушку.
 */
const DIR = "/images/demo";

/** Товары каталога lib/demo/seed.ts, для каждого есть файл `${slug}.svg`. */
const ILLUSTRATED = new Set([
  "anker-klinovoy-10-100",
  "avtomat-16a-1p",
  "bosch-bity-extra-hard-32",
  "bosch-gbh-2-26-dfr",
  "bosch-gll-3-80",
  "bosch-gsr-180-li",
  "bosch-gws-750-125",
  "bosch-pst-700-e",
  "cement-m500-50",
  "dewalt-dcd778s2t",
  "dewalt-dcm561p1",
  "dewalt-dcm565p1",
  "dyubel-gvozd-6-40",
  "emal-pf-115-27",
  "gruntovka-glub-pron-10",
  "interskol-d-16-1050r",
  "interskol-ushm-125-900",
  "kabel-vvgng-3-25-100",
  "knauf-flizen-25",
  "knauf-hp-finish-25",
  "knauf-rotband-30",
  "kraska-interernaya-14",
  "lopata-shtykovaya",
  "makita-df001dw",
  "makita-elm3720",
  "makita-ga9020",
  "makita-hp1630k",
  "makita-hr2470",
  "makita-hs7601",
  "makita-ld030p",
  "metabo-khe-2660-quick",
  "mufta-ppr-25",
  "provod-pvs-2-15-50",
  "samorezy-po-derevu-42-75",
  "shchit-12-moduley",
  "tachka-sadovaya-90",
  "truba-pp-pn20-25",
  "vira-kuvalda-3kg",
  "vira-molotok-gvozdoder",
  "vira-smesitel-kuhnya",
  "vira-smesitel-vanna",
  "vira-uroven-800",
  "zubr-molotok-500",
  "zubr-nabor-otvertok-6",
  "zubr-ruletka-5m",
  "zubr-sekator-expert",
  "zubr-zp-24-680-k",
]);

const NAME_RULES: [pattern: RegExp, slug: string][] = [
  [/перфоратор/i, "bosch-gbh-2-26-dfr"],
  [/миксер/i, "interskol-d-16-1050r"],
  [/шуруповёрт|шуруповерт/i, "bosch-gsr-180-li"],
  [/дрель/i, "makita-hp1630k"],
  [/ушм|болгарка|шлифмашин/i, "bosch-gws-750-125"],
  [/лобзик/i, "bosch-pst-700-e"],
  [/пила/i, "makita-hs7601"],
  [/отвёртк|отвертк/i, "zubr-nabor-otvertok-6"],
  [/кувалда/i, "vira-kuvalda-3kg"],
  [/молоток/i, "zubr-molotok-500"],
  [/рулетка/i, "zubr-ruletka-5m"],
  [/уровень/i, "vira-uroven-800"],
  [/цемент/i, "cement-m500-50"],
  [/штукатурка/i, "knauf-rotband-30"],
  [/шпакл|шпатл/i, "knauf-hp-finish-25"],
  [/клей/i, "knauf-flizen-25"],
  [/саморез/i, "samorezy-po-derevu-42-75"],
  [/анкер/i, "anker-klinovoy-10-100"],
  [/грунтовка/i, "gruntovka-glub-pron-10"],
  [/краска/i, "kraska-interernaya-14"],
  [/эмаль/i, "emal-pf-115-27"],
  [/смеситель/i, "vira-smesitel-kuhnya"],
  [/труба/i, "truba-pp-pn20-25"],
  [/кабель/i, "kabel-vvgng-3-25-100"],
  [/провод/i, "provod-pvs-2-15-50"],
  [/газонокосилка/i, "makita-elm3720"],
  [/лопата/i, "lopata-shtykovaya"],
  [/тачка/i, "tachka-sadovaya-90"],
  [/секатор/i, "zubr-sekator-expert"],
];

export const PRODUCT_PLACEHOLDER_IMAGE = "/images/no-image.svg";

export function findProductImage({ slug, name }: { slug: string; name: string }): string | null {
  const match = ILLUSTRATED.has(slug) ? slug : NAME_RULES.find(([pattern]) => pattern.test(name))?.[1];
  return match ? `${DIR}/${match}.svg` : null;
}

/** Картинка раздела каталога — товар, который лучше всего его представляет. */
const CATEGORY_IMAGES: Record<string, string> = {
  elektroinstrument: "bosch-gsr-180-li",
  "dreli-shurupoverty": "makita-hp1630k",
  perforatory: "bosch-gbh-2-26-dfr",
  ushm: "makita-ga9020",
  "lobziki-i-pily": "makita-hs7601",
  "ruchnoy-instrument": "zubr-molotok-500",
  "otvertki-i-bity": "zubr-nabor-otvertok-6",
  "molotki-i-kuvaldy": "vira-kuvalda-3kg",
  "izmeritelnyy-instrument": "zubr-ruletka-5m",
  stroymaterialy: "kraska-interernaya-14",
  "suhie-smesi": "knauf-rotband-30",
  "krepezh-i-metizy": "samorezy-po-derevu-42-75",
  "lakokrasochnye-materialy": "emal-pf-115-27",
  santehnika: "vira-smesitel-kuhnya",
  smesiteli: "vira-smesitel-vanna",
  "truby-i-fitingi": "truba-pp-pn20-25",
  elektrika: "kabel-vvgng-3-25-100",
  "kabel-i-provod": "provod-pvs-2-15-50",
  "avtomatika-i-shchity": "shchit-12-moduley",
  "sad-i-ogorod": "makita-elm3720",
  "sadovaya-tehnika": "dewalt-dcm561p1",
  "sadovyy-inventar": "tachka-sadovaya-90",
};

export function findCategoryImage(slug: string): string {
  const match = CATEGORY_IMAGES[slug];
  return match ? `${DIR}/${match}.svg` : PRODUCT_PLACEHOLDER_IMAGE;
}

// Real evaluation data from maabra/bottle-fill-level-detection
// Sources: evaluacija/rezultati/sazetak.csv, rezultati_po_boci.csv, ansambl.csv

export const BOTTLE_SUMMARY = [
  {
    id: 'lab',
    name: { en: 'CIELAB distance', hr: 'CIELAB udaljenost' },
    file: 'algoritmi/lab_euklidska.py',
    found: 32,
    precision: 0.696,
    recall: 0.492,
    iou: 0.752,
    mae: 16.69,
    rmse: 22.72,
    time: 0.26,
    explain: {
      en: 'Measures Euclidean colour distance between neighbouring pixels in CIELAB space. Because lightness sits in its own channel, shadows hurt it less than in raw RGB. It reached the highest precision (0.696) at 0.26 seconds per photo.',
      hr: 'Računa euklidsku udaljenost boja između susjednih piksela u prostoru CIELAB. Budući da je svjetlina odvojena u vlastitom kanalu, sjene smetaju manje nego u RGB prostoru. Postigla je najveću preciznost (0,696) uz 0,26 sekundi po fotografiji.',
    },
  },
  {
    id: 'rgb',
    name: { en: 'RGB distance', hr: 'RGB udaljenost' },
    file: 'algoritmi/rgb_euklidska.py',
    found: 29,
    precision: 0.617,
    recall: 0.446,
    iou: 0.767,
    mae: 17.02,
    rmse: 23.71,
    time: 0.25,
    explain: {
      en: 'Runs the same neighbour-gradient detector directly in RGB/BGR space as a baseline. It is slightly faster (0.25 seconds per photo), but drops in both precision and recall whenever light shifts across the glass.',
      hr: 'Pokreće isti detektor gradijenata izravno u RGB/BGR prostoru kao osnovnu usporedbu. Malo je brža (0,25 sekundi po fotografiji), ali gubi na preciznosti i odzivu čim svjetlo neujednačeno pada na staklo.',
    },
  },
  {
    id: 'kmeans',
    name: { en: 'K-means', hr: 'K-means' },
    file: 'algoritmi/kmeans_euklidska.py',
    found: 39,
    precision: 0.684,
    recall: 0.6,
    iou: 0.767,
    mae: 15.77,
    rmse: 21.32,
    time: 2.2,
    explain: {
      en: 'Groups pixels by Euclidean distance to cluster centres using colour, saturation and position. That lets it pull more bottles off busy backgrounds (39 of 65 found), but it takes 2.20 seconds per photo.',
      hr: 'Grupira piksele prema euklidskoj udaljenosti do centara klastera koristeći boju, zasićenost i položaj. Tako pronalazi najviše boca na složenim pozadinama (39 od 65), ali traje 2,20 sekundi po fotografiji.',
    },
  },
  {
    id: 'chanvese',
    name: { en: 'Chan-Vese', hr: 'Chan-Vese' },
    file: 'algoritmi/chanvese_euklidska.py',
    found: 26,
    precision: 0.684,
    recall: 0.4,
    iou: 0.738,
    mae: 14.53,
    rmse: 19.29,
    time: 1.04,
    explain: {
      en: 'Separates foreground and background by squared distance to regional mean colours with morphological smoothing. It has the lowest mean fill error (14.53 points), but only because error is measured on the 26 bottles it managed to find.',
      hr: 'Odvaja objekt i pozadinu kvadratnom udaljenošću do prosječnih boja regija uz morfološko zaglađivanje. Ima najmanju prosječnu pogrešku razine (14,53 postotnih bodova), ali samo zato što se pogreška računa na 26 boca koje je uspjela pronaći.',
    },
  },
];

// 5 real photos from boce/ with pre-computed OpenCV outputs in public/bottle/
// Numbers taken directly from evaluacija/rezultati/rezultati_po_boci.csv
export const BOTTLE_SAMPLES = [
  {
    id: '20260723_181058_jedna_jako_visoka_jednostavna',
    label: { en: 'Clean single bottle (bright)', hr: 'Jedna boca, jednostavno' },
    condition: { en: 'Bright light, plain wall, coloured liquid', hr: 'Jako svjetlo, jednostavna pozadina, obojena tekućina' },
    groundTruth: 48.8,
    note: {
      en: 'All four methods lock onto the bottle cleanly (IoU above 0.96) and stay within 3.6 percentage points of the hand-marked level.',
      hr: 'Sve četiri metode čisto pronalaze bocu (IoU iznad 0,96) i ostaju unutar 3,6 postotnih bodova od ručno označene razine.',
    },
    results: {
      lab: { est: 47.3, iou: 0.967, err: -1.4 },
      rgb: { est: 49.3, iou: 0.962, err: 0.5 },
      kmeans: { est: 50.5, iou: 0.971, err: 1.8 },
      chanvese: { est: 45.2, iou: 0.971, err: -3.6 },
    },
  },
  {
    id: '20260723_181157_vise_jako_niska_jednostavna',
    label: { en: 'Three bottles in a row', hr: 'Tri boce u nizu' },
    condition: { en: 'Bright light, plain wall, mixed clear and coloured liquids', hr: 'Jako svjetlo, jednostavna pozadina, prozirne i obojene tekućine' },
    groundTruth: 48.6,
    note: {
      en: 'Middle bottle (coloured liquid, 48.6%) stays within 3.9 points across all four methods. The clear bottle next to it (49.3%) drifts up to 25.8 points under Chan-Vese.',
      hr: 'Srednja boca (obojena tekućina, 48,6%) ostaje unutar 3,9 bodova u sve četiri metode. Prozirna boca pokraj nje (49,3%) u metodi Chan-Vese odstupa do 25,8 bodova.',
    },
    results: {
      lab: { est: 51.5, iou: 0.913, err: 2.8 },
      rgb: { est: 52.5, iou: 0.912, err: 3.9 },
      kmeans: { est: 51.0, iou: 0.966, err: 2.4 },
      chanvese: { est: 46.5, iou: 0.966, err: -2.1 },
    },
  },
  {
    id: 'IMG_6205_jedna_slabo_visoka_kompleksna',
    label: { en: 'Low light, cluttered room', hr: 'Slabo svjetlo, složena pozadina' },
    condition: { en: 'Dim room, cluttered background, coloured liquid', hr: 'Slabo osvjetljenje, složena pozadina, obojena tekućina' },
    groundTruth: 55.1,
    note: {
      en: 'CIELAB misses by only 2.2 points despite the dim room, while Chan-Vese locks onto a shadow lower in the bottle and misses by 27.8 points.',
      hr: 'CIELAB griješi samo 2,2 boda unatoč slabom svjetlu, dok Chan-Vese hvata sjenu niže u boci i griješi za 27,8 bodova.',
    },
    results: {
      lab: { est: 52.9, iou: 0.725, err: -2.2 },
      rgb: { est: 63.9, iou: 0.712, err: 8.8 },
      kmeans: { est: 50.7, iou: 0.488, err: -4.4 },
      chanvese: { est: 27.3, iou: 0.705, err: -27.8 },
    },
  },
  {
    id: '20260723_133601_jedna_umjereno_visoka_kompleksna',
    label: { en: 'Failure: label and clutter', hr: 'Pogreška: etiketa i pozadina' },
    condition: { en: 'Moderate light, cluttered room, coloured liquid', hr: 'Umjereno svjetlo, složena pozadina, obojena tekućina' },
    groundTruth: 72.1,
    note: {
      en: 'All four methods locate the bottle well (IoU 0.80 to 0.86), but strong edges from the label and background pull the horizontal meniscus line down by 20 to 32 points.',
      hr: 'Sve četiri metode dobro nalaze bocu (IoU 0,80 do 0,86), ali jaki rubovi etikete i pozadine povlače crtu razine za 20 do 32 boda prema dolje.',
    },
    results: {
      lab: { est: 40.8, iou: 0.86, err: -31.3 },
      rgb: { est: 40.3, iou: 0.86, err: -31.8 },
      kmeans: { est: 52.6, iou: 0.8, err: -19.6 },
      chanvese: { est: 43.9, iou: 0.861, err: -28.2 },
    },
  },
  {
    id: '20260723_170705_jedna_umjereno_visoka_kompleksna',
    label: { en: 'Failure: clear liquid and reflection', hr: 'Pogreška: prozirna tekućina i odsjaj' },
    condition: { en: 'Moderate light, cluttered room, transparent liquid', hr: 'Umjereno svjetlo, složena pozadina, prozirna tekućina' },
    groundTruth: 67.4,
    note: {
      en: 'Clear liquid against a noisy room has almost no colour boundary. Every method underestimates the fill by 25 to 44 percentage points.',
      hr: 'Prozirna tekućina ispred šarene pozadine gotovo nema prijelaz boje. Svaka metoda podcjenjuje razinu za 25 do 44 postotna boda.',
    },
    results: {
      lab: { est: 27.8, iou: 0.536, err: -39.5 },
      rgb: { est: 26.4, iou: 0.517, err: -40.9 },
      kmeans: { est: 23.1, iou: 0.588, err: -44.2 },
      chanvese: { est: 42.2, iou: 0.709, err: -25.1 },
    },
  },
];

// All 44 absolute errors (percentage points) from evaluacija/rezultati/ansambl.csv
export const ENSEMBLE_ABS_ERRORS = [
  4.1, 19.7, 15.9, 24.5, 18.9, 27.2, 57.8, 15.1, 16.9, 1.8, 1.6, 3.9, 29.8, 7.3, 20.3, 0.4, 15.0,
  8.5, 6.6, 40.2, 24.0, 20.2, 41.8, 16.3, 8.0, 6.7, 23.5, 3.3, 3.1, 0.3, 0.4, 1.4, 2.6, 4.6, 3.3,
  0.5, 27.8, 27.3, 7.8, 11.4, 5.0, 41.0, 3.3, 7.4,
];

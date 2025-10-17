import surahsData from '@/assets/surahs';
import ayatData from '@/assets/ayat';

export interface Verse {
  number: number;
  text: {
    ar: string;
    emlaey: string;
  };
  juz: number;
  page: number;
  sajda?: boolean;
  meaning?: string;
}

export interface Surah {
  number: number;
  name: {
    ar: string;
  };
  revelation_place: string;
  verses_count: number;
  verses: Verse[];
}

// ✅ List of Sajda Ayah IDs (adjust if your ayat.ts has different indexing)
const sajdaAyat = [7, 13, 38, 53, 62, 84, 96, 102, 122, 150, 162, 176, 206, 219, 248];

export function getSurahs(): Surah[] {
  return surahsData.map(surah => {
    const verses = ayatData
      .filter(aya => aya.sora === surah.number)
      .map(aya => ({
        number: aya.aya_no,
        text: {
          ar: aya.aya_text,
          emlaey: aya.aya_text_emlaey
        },
        juz: aya.jozz,
        page: aya.page,
        meaning: aya.maany_aya || "",
        sajda: sajdaAyat.includes(aya.id)
      }));

    return {
      number: surah.number,
      name: {
        ar: surah.name_ar,
      },
      revelation_place: surah.type,
      verses_count: verses.length,
      verses
    };
  });
}

export function getSurahByNumber(number: number): Surah | undefined {
  return getSurahs().find(surah => surah.number === number);
}

export function getVersesBySurah(surahNumber: number): Verse[] {
  const surah = getSurahByNumber(surahNumber);
  return surah ? surah.verses : [];
}

export function getAyahMeaning(surahNumber: number, ayahNumber: number): string | undefined {
  const ayah = ayatData.find(
    aya => aya.sora === surahNumber && aya.aya_no === ayahNumber
  );
  return ayah?.maany_aya;
}

// 🔍 Search ayah by text, surah number or name
export function searchAyah(query: string): {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  text: string;
  emlaey: string;
  meaning?: string;
  page: number;
}[] {
  const lowerQuery = query.toLowerCase().trim();

  return ayatData
    .filter(aya => {
      const surah = surahsData.find(s => s.number === aya.sora);
      const matchText =
        aya.aya_text.includes(query) ||
        aya.aya_text_emlaey.toLowerCase().includes(lowerQuery);
      const matchSurahName = surah?.name_ar.includes(query);
      const matchSurahNumber = aya.sora.toString() === query;
      const matchAyahNumber = aya.aya_no.toString() === query;

      return matchText || matchSurahName || matchSurahNumber || matchAyahNumber;
    })
    .map(aya => {
      const surah = surahsData.find(s => s.number === aya.sora);
      return {
        surahNumber: aya.sora,
        surahName: surah?.name_ar || '',
        ayahNumber: aya.aya_no,
        text: aya.aya_text,
        emlaey: aya.aya_text_emlaey,
        meaning: aya.maany_aya || '',
        page: aya.page,
      };
    });
}

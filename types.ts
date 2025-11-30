export interface ExampleSentence {
  english: string;
  thai: string;
}

export interface VocabularyData {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  thaiTranslation: string;
  definition: string;
  tenses: {
    past: ExampleSentence;
    present: ExampleSentence;
    future: ExampleSentence;
  };
}

export interface CameraHandle {
  getSnapshot: () => string | null;
}
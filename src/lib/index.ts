export { AnimatedText, default } from './AnimatedText';
export type { AnimatedTextProps, AnimatedTextHandle, SplitType, TriggerType } from './AnimatedText';

export { registerPreset, getPreset, listPresetNames } from './presets';
export type { Preset, Keyframe, PresetInput, PresetRegistry, RegisteredPresetName } from './presets';

export { segmentGraphemes, segmentWords, splitParagraphs } from './segmentation';
export type { SegmentToken } from './segmentation';

export { groupWordsIntoLines } from './lineGrouping';
export type { MeasuredWord } from './lineGrouping';

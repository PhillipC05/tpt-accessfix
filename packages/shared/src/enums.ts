export enum WCAGLevel {
  A = 'A',
  AA = 'AA',
  AAA = 'AAA',
}

export enum WCAGPrinciple {
  Perceivable = 'Perceivable',
  Operable = 'Operable',
  Understandable = 'Understandable',
  Robust = 'Robust',
}

export enum WCAGGuideline {
  NonTextContent = '1.1.1',
  AudioOnlyVideoOnly = '1.2.1',
  Captions = '1.2.2',
  AudioDescription = '1.2.3',
  InfoAndRelationships = '1.3.1',
  MeaningfulSequence = '1.3.2',
  SensoryCharacteristics = '1.3.3',
  UseOfColor = '1.4.1',
  AudioControl = '1.4.2',
  ContrastMinimum = '1.4.3',
  ResizeText = '1.4.4',
  ImagesOfText = '1.4.5',
  Keyboard = '2.1.1',
  NoKeyboardTrap = '2.1.2',
  TimingAdjustable = '2.2.1',
  PauseStopHide = '2.2.2',
  ThreeFlashes = '2.3.1',
  BypassBlocks = '2.4.1',
  PageTitled = '2.4.2',
  FocusOrder = '2.4.3',
  LinkPurposeInContext = '2.4.4',
  LanguageOfPage = '3.1.1',
  LanguageOfParts = '3.1.2',
  OnFocus = '3.2.1',
  OnInput = '3.2.2',
  ConsistentNavigation = '3.2.3',
  ConsistentIdentification = '3.2.4',
  ErrorIdentification = '3.3.1',
  LabelsOrInstructions = '3.3.2',
  ErrorSuggestion = '3.3.3',
  ErrorPrevention = '3.3.4',
  Parsing = '4.1.1',
  NameRoleValue = '4.1.2',
  TargetSize = '2.5.8',
  FocusAppearance = '2.4.13',
  DraggingMovements = '2.5.7',
  ContrastEnhanced = '1.4.6',
  NonTextContrast = '1.4.11',
  TextSpacing = '1.4.12',
}

export enum ConfidenceLevel {
  High = 'high',
  Medium = 'medium',
  Low = 'low',
}

export enum FrameworkType {
  React = 'react',
  Vue = 'vue',
  Angular = 'angular',
  Svelte = 'svelte',
  Vanilla = 'vanilla',
  Unknown = 'unknown',
}

export enum ViolationCategory {
  SemanticHtml = 'semantic-html',
  Aria = 'aria',
  Keyboard = 'keyboard',
  Color = 'color',
  Focus = 'focus',
  Forms = 'forms',
  Images = 'images',
  Language = 'language',
  Navigation = 'navigation',
  Timing = 'timing',
  Sensory = 'sensory',
  Structure = 'structure',
  Text = 'text',
  Video = 'video',
  Audio = 'audio',
  Other = 'other',
}

export enum RemediationType {
  AutoFix = 'auto-fix',
  ReviewRequired = 'review-required',
  Educational = 'educational',
}

export enum OutputFormat {
  JSON = 'json',
  HTML = 'html',
  JUnit = 'junit',
  SARIF = 'sarif',
  Markdown = 'markdown',
}

export enum Severity {
  Critical = 'critical',
  Serious = 'serious',
  Moderate = 'moderate',
  Minor = 'minor',
}
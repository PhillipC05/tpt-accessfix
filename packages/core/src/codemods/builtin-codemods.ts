import type { CodemodEngine } from './codemod-engine.js';
import { AltTextCodemod } from './alt-text-codemod.js';
import { SemanticHtmlCodemod } from './semantic-html-codemod.js';
import { FormLabelCodemod } from './form-label-codemod.js';
import { KeyboardHandlerCodemod } from './keyboard-handler-codemod.js';
import { LanguageAttributeCodemod } from './language-attribute-codemod.js';
import { SkipLinkCodemod } from './skip-link-codemod.js';
import { AriaLiveCodemod } from './aria-live-codemod.js';
import { HeadingCodemod } from './heading-codemod.js';
import { ContrastCodemod } from './contrast-codemod.js';
import { FocusTrapCodemod } from './focus-trap-codemod.js';

export function registerBuiltinCodemods(engine: CodemodEngine): void {
  engine.register(new AltTextCodemod());
  engine.register(new SemanticHtmlCodemod());
  engine.register(new FormLabelCodemod());
  engine.register(new KeyboardHandlerCodemod());
  engine.register(new LanguageAttributeCodemod());
  engine.register(new SkipLinkCodemod());
  engine.register(new AriaLiveCodemod());
  engine.register(new HeadingCodemod());
  engine.register(new ContrastCodemod());
  engine.register(new FocusTrapCodemod());
}
export interface EducationalExplanation {
  ruleId: string;
  title: string;
  wcagCriteria: string[];
  wcagLink: string;
  description: string;
  impact: string;
  assistiveTechScenario: string;
  howToFix: string;
  examples: {
    incorrect: string;
    correct: string;
  };
}

export const educationalExplanations: Record<string, EducationalExplanation> = {
  'alt-text': {
    ruleId: 'alt-text',
    title: 'Images must have alt text',
    wcagCriteria: ['1.1.1 Non-text Content (Level A)'],
    wcagLink: 'https://www.w3.org/WAI/WCAG21/Understanding/non-text-content.html',
    description: 'All img elements must have an alt attribute that describes the image content.',
    impact: 'Screen reader users cannot understand the purpose of images without alt text.',
    assistiveTechScenario: 'A blind user navigates a product page. Without alt text on product images, the screen reader announces "image" with no description, leaving the user unable to evaluate the product.',
    howToFix: 'Add a descriptive alt attribute to each img element. For decorative images, use alt="" (empty alt). For informative images, describe the content concisely.',
    examples: {
      incorrect: '<img src="photo.jpg">',
      correct: '<img src="photo.jpg" alt="Team meeting in conference room">',
    },
  },
  'form-label': {
    ruleId: 'form-label',
    title: 'Form inputs must have labels',
    wcagCriteria: ['1.3.1 Info and Relationships (Level A)', '3.3.2 Labels or Instructions (Level A)'],
    wcagLink: 'https://www.w3.org/WAI/WCAG21/Understanding/labels-or-instructions.html',
    description: 'Every form input must have an associated label element or aria-label/aria-labelledby.',
    impact: 'Screen reader users cannot identify what information each form field expects.',
    assistiveTechScenario: 'A visually impaired user fills out a registration form. Without labels, the screen reader only announces "edit text" for each field, making it impossible to know which field is for name, email, or password.',
    howToFix: 'Use a label element with a for attribute matching the input id. Alternatively, use aria-label or aria-labelledby attributes.',
    examples: {
      incorrect: '<input type="email" name="email">',
      correct: '<label for="email">Email</label><input type="email" id="email" name="email">',
    },
  },
  'language-attribute': {
    ruleId: 'language-attribute',
    title: 'HTML must have lang attribute',
    wcagCriteria: ['3.1.1 Language of Page (Level A)'],
    wcagLink: 'https://www.w3.org/WAI/WCAG21/Understanding/language-of-page.html',
    description: 'The html element must have a lang attribute specifying the page language.',
    impact: 'Screen readers cannot determine the correct pronunciation for page content.',
    assistiveTechScenario: 'A French-speaking user with a screen reader visits a bilingual website. Without the lang attribute, the screen reader attempts to pronounce French text using English rules, making it unintelligible.',
    howToFix: 'Add lang="en" (or appropriate language code) to the html element.',
    examples: {
      incorrect: '<html>',
      correct: '<html lang="en">',
    },
  },
  'heading-hierarchy': {
    ruleId: 'heading-hierarchy',
    title: 'Headings must form proper hierarchy',
    wcagCriteria: ['1.3.1 Info and Relationships (Level A)'],
    wcagLink: 'https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html',
    description: 'Heading levels (h1-h6) must be in sequential order without skipping levels.',
    impact: 'Screen reader users rely on heading structure to navigate page content.',
    assistiveTechScenario: 'A blind user opens a long article. They use the screen reader to list headings for navigation. Skipped heading levels (e.g., h1 to h3) break the document outline, making navigation confusing.',
    howToFix: 'Ensure headings follow a sequential hierarchy: h1 > h2 > h3, etc. Do not skip heading levels.',
    examples: {
      incorrect: '<h1>Title</h1><h3>Subtitle</h3>',
      correct: '<h1>Title</h1><h2>Subtitle</h2>',
    },
  },
  'skip-navigation': {
    ruleId: 'skip-navigation',
    title: 'Pages need skip navigation link',
    wcagCriteria: ['2.4.1 Bypass Blocks (Level A)'],
    wcagLink: 'https://www.w3.org/WAI/WCAG21/Understanding/bypass-blocks.html',
    description: 'Pages with navigation must provide a mechanism to skip to main content.',
    impact: 'Keyboard users must tab through all navigation links before reaching main content.',
    assistiveTechScenario: 'A keyboard-only user visits a page with 20 navigation links. Without a skip link, they must press Tab 20 times to reach the main content on every page load.',
    howToFix: 'Add a skip navigation link as the first focusable element that links to the main content area.',
    examples: {
      incorrect: '<nav><a href="/home">Home</a>...</nav><main>Content</main>',
      correct: '<a href="#main-content" class="skip-link">Skip to main content</a><nav>...</nav><main id="main-content">Content</main>',
    },
  },
  'semantic-html': {
    ruleId: 'semantic-html',
    title: 'Use semantic HTML5 elements',
    wcagCriteria: ['1.3.1 Info and Relationships (Level A)'],
    wcagLink: 'https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html',
    description: 'Use semantic HTML elements (nav, main, header, footer, article, section) instead of generic divs.',
    impact: 'Assistive technology cannot identify page regions without semantic elements.',
    assistiveTechScenario: 'A screen reader user tries to navigate to the main content area. Without semantic elements like <main>, they cannot use landmarks to jump directly to content.',
    howToFix: 'Replace generic div elements with appropriate semantic HTML5 elements.',
    examples: {
      incorrect: '<div class="nav"><div class="main">Content</div></div>',
      correct: '<nav><main>Content</main></nav>',
    },
  },
  'aria-roles': {
    ruleId: 'aria-roles',
    title: 'Interactive elements need ARIA roles',
    wcagCriteria: ['4.1.2 Name, Role, Value (Level A)'],
    wcagLink: 'https://www.w3.org/WAI/WCAG21/Understanding/name-role-value.html',
    description: 'Interactive elements must have appropriate ARIA roles or use native HTML elements.',
    impact: 'Assistive technology cannot determine the purpose of interactive elements.',
    assistiveTechScenario: 'A screen reader user encounters a clickable div. Without a role, the screen reader treats it as generic text, not announcing it as interactive or its purpose.',
    howToFix: 'Use native HTML elements (button, a, input) when possible. For custom elements, add appropriate role attributes.',
    examples: {
      incorrect: '<div onclick="submit()">Submit</div>',
      correct: '<button type="submit">Submit</button>',
    },
  },
  'keyboard-support': {
    ruleId: 'keyboard-support',
    title: 'Click handlers need keyboard support',
    wcagCriteria: ['2.1.1 Keyboard (Level A)'],
    wcagLink: 'https://www.w3.org/WAI/WCAG21/Understanding/keyboard.html',
    description: 'All interactive elements must be operable with keyboard alone.',
    impact: 'Keyboard-only users cannot activate interactive elements without keyboard handlers.',
    assistiveTechScenario: 'A motor-impaired user navigates with keyboard only. A clickable div with no keyboard handler is completely inaccessible to them.',
    howToFix: 'Add onKeyDown handlers for Enter and Space keys, or use native HTML elements that have built-in keyboard support.',
    examples: {
      incorrect: '<div onclick="action()">Click me</div>',
      correct: '<button onclick="action()">Click me</button>',
    },
  },
  'color-contrast': {
    ruleId: 'color-contrast',
    title: 'Text needs sufficient contrast',
    wcagCriteria: ['1.4.3 Contrast (Minimum) (Level AA)'],
    wcagLink: 'https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html',
    description: 'Text must have a contrast ratio of at least 4.5:1 against its background.',
    impact: 'Low-vision users cannot read text with insufficient contrast.',
    assistiveTechScenario: 'A user with moderate vision loss visits a page with light gray text on white background. The low contrast makes the text blend into the background, rendering it unreadable.',
    howToFix: 'Increase the contrast ratio by darkening text or lightening the background. Use tools to verify the ratio meets 4.5:1 for normal text.',
    examples: {
      incorrect: '<p style="color: #aaa; background: white;">Low contrast text</p>',
      correct: '<p style="color: #595959; background: white;">High contrast text</p>',
    },
  },
  'focus-indicator': {
    ruleId: 'focus-indicator',
    title: 'Interactive elements need visible focus',
    wcagCriteria: ['2.4.7 Focus Visible (Level AA)'],
    wcagLink: 'https://www.w3.org/WAI/WCAG21/Understanding/focus-visible.html',
    description: 'Interactive elements must have a visible focus indicator when focused via keyboard.',
    impact: 'Keyboard users cannot see which element currently has focus.',
    assistiveTechScenario: 'A keyboard-only user tabs through a page. Without visible focus indicators, they cannot tell which element is currently focused, making navigation guesswork.',
    howToFix: 'Ensure focus styles are visible. Do not use outline: none without providing an alternative focus indicator.',
    examples: {
      incorrect: 'button:focus { outline: none; }',
      correct: 'button:focus { outline: 2px solid #4a90d9; outline-offset: 2px; }',
    },
  },
};

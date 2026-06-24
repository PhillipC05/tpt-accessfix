export interface ASTNode {
  type: string;
  start: number;
  end: number;
  loc?: {
    start: { line: number; column: number };
    end: { line: number; column: number };
  };
  [key: string]: unknown;
}

export interface JSXElement extends ASTNode {
  type: 'JSXElement';
  openingElement: JSXOpeningElement;
  closingElement: JSXClosingElement | null;
  children: ASTNode[];
}

export interface JSXOpeningElement extends ASTNode {
  type: 'JSXOpeningElement';
  name: JSXIdentifier | JSXMemberExpression;
  attributes: JSXAttribute[];
  selfClosing: boolean;
}

export interface JSXClosingElement extends ASTNode {
  type: 'JSXClosingElement';
  name: JSXIdentifier | JSXMemberExpression;
}

export interface JSXIdentifier extends ASTNode {
  type: 'JSXIdentifier';
  name: string;
}

export interface JSXMemberExpression extends ASTNode {
  type: 'JSXMemberExpression';
  object: JSXIdentifier;
  property: JSXIdentifier;
}

export interface JSXAttribute extends ASTNode {
  type: 'JSXAttribute';
  name: JSXIdentifier;
  value: ASTNode | null;
}

export interface JSXText extends ASTNode {
  type: 'JSXText';
  value: string;
}

export interface JSXExpressionContainer extends ASTNode {
  type: 'JSXExpressionContainer';
  expression: ASTNode;
}

export interface HTMLElement extends ASTNode {
  type: 'HTMLElement';
  tagName: string;
  attributes: HTMLAttribute[];
  children: ASTNode[];
  selfClosing: boolean;
}

export interface HTMLAttribute extends ASTNode {
  type: 'HTMLAttribute';
  name: string;
  value: string | null;
}

export interface VueTemplateNode extends ASTNode {
  type: 'VueTemplateNode';
  tag: string;
  attrs: Record<string, string>;
  directives: VueDirective[];
  children: ASTNode[];
}

export interface VueDirective extends ASTNode {
  type: 'VueDirective';
  name: string;
  argument: string | null;
  modifiers: string[];
  value: string;
}

export interface SvelteElement extends ASTNode {
  type: 'SvelteElement';
  tag: string;
  attributes: SvelteAttribute[];
  children: ASTNode[];
}

export interface SvelteAttribute extends ASTNode {
  type: 'SvelteAttribute';
  name: string;
  value: string | null;
  expression: ASTNode | null;
}

export interface AngularTemplateNode extends ASTNode {
  type: 'AngularTemplateNode';
  tag: string;
  attributes: AngularAttribute[];
  structuralDirectives: AngularStructuralDirective[];
  children: ASTNode[];
}

export interface AngularAttribute extends ASTNode {
  type: 'AngularAttribute';
  name: string;
  value: string | null;
  binding: boolean;
}

export interface AngularStructuralDirective extends ASTNode {
  type: 'AngularStructuralDirective';
  name: string;
  expression: string;
}

export function createASTNode(type: string, start: number, end: number, props: Record<string, unknown> = {}): ASTNode {
  return { type, start, end, ...props };
}

export function isJSXElement(node: ASTNode): node is JSXElement {
  return node.type === 'JSXElement';
}

export function isHTMLElement(node: ASTNode): node is HTMLElement {
  return node.type === 'HTMLElement';
}

export function findNodesByType(node: ASTNode, type: string): ASTNode[] {
  const results: ASTNode[] = [];
  if (node.type === type) {
    results.push(node);
  }
  for (const key in node) {
    if (key === 'type' || key === 'start' || key === 'end' || key === 'loc') continue;
    const child = node[key];
    if (Array.isArray(child)) {
      for (const item of child) {
        if (item && typeof item === 'object' && 'type' in item) {
          results.push(...findNodesByType(item as ASTNode, type));
        }
      }
    } else if (child && typeof child === 'object' && 'type' in child) {
      results.push(...findNodesByType(child as ASTNode, type));
    }
  }
  return results;
}

export function findNodesByTagName(node: ASTNode, tagName: string): ASTNode[] {
  const results: ASTNode[] = [];
  if (isHTMLElement(node) && node.tagName.toLowerCase() === tagName.toLowerCase()) {
    results.push(node);
  }
  if (isJSXElement(node)) {
    const openingName = node.openingElement.name;
    if (openingName.type === 'JSXIdentifier' && openingName.name.toLowerCase() === tagName.toLowerCase()) {
      results.push(node);
    }
  }
  for (const key in node) {
    if (key === 'type' || key === 'start' || key === 'end' || key === 'loc') continue;
    const child = node[key];
    if (Array.isArray(child)) {
      for (const item of child) {
        if (item && typeof item === 'object' && 'type' in item) {
          results.push(...findNodesByTagName(item as ASTNode, tagName));
        }
      }
    } else if (child && typeof child === 'object' && 'type' in child) {
      results.push(...findNodesByTagName(child as ASTNode, tagName));
    }
  }
  return results;
}

export function getAttributeValue(node: ASTNode, attrName: string): string | null {
  if (isJSXElement(node)) {
    const attr = node.openingElement.attributes.find(
      a => a.type === 'JSXAttribute' && a.name.name === attrName,
    ) as JSXAttribute | undefined;
    if (attr?.value) {
      if (attr.value.type === 'StringLiteral') {
        return (attr.value as unknown as { value: string }).value;
      }
      if (attr.value.type === 'JSXExpressionContainer') {
        return null; // dynamic value, can't determine statically
      }
    }
    return null;
  }

  if (isHTMLElement(node)) {
    const attr = node.attributes.find(a => a.name === attrName);
    return attr?.value ?? null;
  }

  return null;
}
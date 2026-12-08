export const mathMacros: Record<string, string> = {
  '\\R': '\\mathbb{R}',
  '\\Z': '\\mathbb{Z}',
  '\\Q': '\\mathbb{Q}',
  '\\N': '\\mathbb{N}',
  '\\C': '\\mathbb{C}',
  '\\F': '\\mathbb{F}',
  '\\Hom': '\\operatorname{Hom}',
  '\\id': '\\operatorname{id}',
}

export function mathOptions() {
  return {
    macros: { ...mathMacros },
    trust: false,
    throwOnError: true,
    strict: 'error' as const,
    maxExpand: 1000,
    maxSize: 20,
    output: 'htmlAndMathml' as const,
  }
}

export const FORM_IDS = [
  'tree',
  'heart',
  'star',
  'snowflake',
  'galaxy',
  'text',
] as const

export type FormId = (typeof FORM_IDS)[number]

export interface FormMeta {
  id: FormId
  label: string
  glyph: string
  index: number
}

export const FORMS: FormMeta[] = [
  { id: 'tree', label: '圣诞树', glyph: '树', index: 0 },
  { id: 'heart', label: '爱心', glyph: '心', index: 1 },
  { id: 'star', label: '五角星', glyph: '星', index: 2 },
  { id: 'snowflake', label: '雪花', glyph: '雪', index: 3 },
  { id: 'galaxy', label: '银河', glyph: '银', index: 4 },
  { id: 'text', label: 'MERRY CHRISTMAS', glyph: '字', index: 5 },
]

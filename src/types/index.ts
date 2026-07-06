export interface Category {
  id: string
  name: string
  parent_id: string | null
  created_at: string
}

export interface Source {
  id: string
  name: string
  type: string
  version: string
  description: string
  created_at: string
  updated_at: string
}

export interface Regulation {
  id: string
  title: string
  content: string
  category_id: string
  source_id: string
  chapter: string
  clause_number: string
  remarks: string
  created_at: string
  updated_at: string
  created_by: string | null
  updated_by: string | null
}

export interface RegulationHistory {
  id: string
  regulation_id: string
  old_content: string | null
  new_content: string | null
  change_description: string
  created_at: string
  created_by: string | null
}

export interface RegulationWithRelations extends Regulation {
  category: Category
  source: Source
}

export interface AuthState {
  isAuthenticated: boolean
  user: {
    id: string
    email: string
  } | null
}

export type DocumentType = 'company_manual' | 'regulatory_rule'

export interface DocumentCategory {
  id: string
  name: string
  type: DocumentType
  created_at: string
  updated_at: string
}

export interface Document {
  id: string
  name: string
  type: DocumentType
  category_id: string
  version: string
  description: string
  file_path: string | null
  created_at: string
  updated_at: string
}

export interface Clause {
  id: string
  document_id: string
  chapter: string
  clause_number: string
  title: string
  content: string
  remarks: string
  created_at: string
  updated_at: string
}

export interface ClauseBinding {
  id: string
  company_clause_id: string
  regulatory_clause_id: string
  notes: string
  created_at: string
  created_by: string | null
}

export interface ClauseWithDocument extends Clause {
  document: Document
}

export interface BindingWithClauses extends ClauseBinding {
  companyClause: Clause
  regulatoryClause: Clause
  companyDocument: Document
  regulatoryDocument: Document
}

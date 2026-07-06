import { create } from 'zustand'
import { Category, Source, Regulation, RegulationHistory, AuthState, Document, Clause, ClauseBinding, DocumentCategory } from '../types'

const STORAGE_KEY = 'manual-db-storage'

interface StoreState {
  auth: AuthState
  categories: Category[]
  sources: Source[]
  regulations: Regulation[]
  currentRegulation: Regulation | null
  regulationHistory: RegulationHistory[]
  
  documentCategories: DocumentCategory[]
  documents: Document[]
  clauses: Clause[]
  clauseBindings: ClauseBinding[]
}

interface Store extends StoreState {
  setAuth: (auth: AuthState) => void
  setCategories: (categories: Category[]) => void
  setSources: (sources: Source[]) => void
  setRegulations: (regulations: Regulation[]) => void
  setCurrentRegulation: (regulation: Regulation | null) => void
  setRegulationHistory: (history: RegulationHistory[]) => void
  
  setDocumentCategories: (categories: DocumentCategory[]) => void
  setDocuments: (documents: Document[]) => void
  setClauses: (clauses: Clause[]) => void
  setClauseBindings: (bindings: ClauseBinding[]) => void
  
  addCategory: (category: Category) => void
  updateCategory: (category: Category) => void
  deleteCategory: (id: string) => void
  
  addSource: (source: Source) => void
  updateSource: (source: Source) => void
  deleteSource: (id: string) => void
  
  addRegulation: (regulation: Regulation) => void
  updateRegulation: (regulation: Regulation) => void
  deleteRegulation: (id: string) => void
  
  addRegulationHistory: (history: RegulationHistory) => void
  
  addDocumentCategory: (category: DocumentCategory) => void
  updateDocumentCategory: (category: DocumentCategory) => void
  deleteDocumentCategory: (id: string) => void
  
  addDocument: (document: Document) => void
  updateDocument: (document: Document) => void
  deleteDocument: (id: string) => void
  
  addClause: (clause: Clause) => void
  updateClause: (clause: Clause) => void
  deleteClause: (id: string) => void
  
  addClauseBinding: (binding: ClauseBinding) => void
  updateClauseBinding: (binding: ClauseBinding) => void
  deleteClauseBinding: (id: string) => void
  
  clearAll: () => void
}

const loadFromStorage = (): Partial<StoreState> => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch {
    console.warn('Failed to load from localStorage')
  }
  return {}
}

const saveToStorage = (state: StoreState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    console.warn('Failed to save to localStorage')
  }
}

const defaultDocumentCategories: DocumentCategory[] = [
  { id: 'cat-1', name: '公司运行手册', type: 'company_manual', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'cat-2', name: 'AOC工作手册', type: 'company_manual', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'cat-3', name: 'AOC手册', type: 'company_manual', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'cat-4', name: '飞行签派员手册', type: 'company_manual', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'cat-5', name: '民航规章', type: 'regulatory_rule', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'cat-6', name: '咨询通告', type: 'regulatory_rule', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
]

const defaultState: StoreState = {
  auth: {
    isAuthenticated: false,
    user: null,
  },
  categories: [],
  sources: [],
  regulations: [],
  currentRegulation: null,
  regulationHistory: [],
  
  documentCategories: defaultDocumentCategories,
  documents: [],
  clauses: [],
  clauseBindings: [],
}

const loadedState = loadFromStorage()

export const useStore = create<Store>((set, get) => ({
  ...defaultState,
  ...loadedState,
  
  setAuth: (auth) => {
    set({ auth })
    saveToStorage(get())
  },
  setCategories: (categories) => {
    set({ categories })
    saveToStorage(get())
  },
  setSources: (sources) => {
    set({ sources })
    saveToStorage(get())
  },
  setRegulations: (regulations) => {
    set({ regulations })
    saveToStorage(get())
  },
  setCurrentRegulation: (currentRegulation) => {
    set({ currentRegulation })
    saveToStorage(get())
  },
  setRegulationHistory: (regulationHistory) => {
    set({ regulationHistory })
    saveToStorage(get())
  },
  
  setDocumentCategories: (documentCategories) => {
    set({ documentCategories })
    saveToStorage(get())
  },
  setDocuments: (documents) => {
    set({ documents })
    saveToStorage(get())
  },
  setClauses: (clauses) => {
    set({ clauses })
    saveToStorage(get())
  },
  setClauseBindings: (clauseBindings) => {
    set({ clauseBindings })
    saveToStorage(get())
  },
  
  addCategory: (category) => {
    set((state) => ({
      categories: [...state.categories, category],
    }))
    saveToStorage(get())
  },
  updateCategory: (category) => {
    set((state) => ({
      categories: state.categories.map((c) => (c.id === category.id ? category : c)),
    }))
    saveToStorage(get())
  },
  deleteCategory: (id) => {
    set((state) => ({
      categories: state.categories.filter((c) => c.id !== id),
    }))
    saveToStorage(get())
  },
  
  addSource: (source) => {
    set((state) => ({
      sources: [...state.sources, source],
    }))
    saveToStorage(get())
  },
  updateSource: (source) => {
    set((state) => ({
      sources: state.sources.map((s) => (s.id === source.id ? source : s)),
    }))
    saveToStorage(get())
  },
  deleteSource: (id) => {
    set((state) => ({
      sources: state.sources.filter((s) => s.id !== id),
    }))
    saveToStorage(get())
  },
  
  addRegulation: (regulation) => {
    set((state) => ({
      regulations: [...state.regulations, regulation],
    }))
    saveToStorage(get())
  },
  updateRegulation: (regulation) => {
    set((state) => ({
      regulations: state.regulations.map((r) => (r.id === regulation.id ? regulation : r)),
    }))
    saveToStorage(get())
  },
  deleteRegulation: (id) => {
    set((state) => ({
      regulations: state.regulations.filter((r) => r.id !== id),
    }))
    saveToStorage(get())
  },
  
  addRegulationHistory: (history) => {
    set((state) => ({
      regulationHistory: [...state.regulationHistory, history],
    }))
    saveToStorage(get())
  },
  
  addDocumentCategory: (category) => {
    set((state) => ({
      documentCategories: [...state.documentCategories, category],
    }))
    saveToStorage(get())
  },
  updateDocumentCategory: (category) => {
    set((state) => ({
      documentCategories: state.documentCategories.map((c) => (c.id === category.id ? category : c)),
    }))
    saveToStorage(get())
  },
  deleteDocumentCategory: (id) => {
    set((state) => ({
      documentCategories: state.documentCategories.filter((c) => c.id !== id),
    }))
    saveToStorage(get())
  },
  
  addDocument: (document) => {
    set((state) => ({
      documents: [...state.documents, document],
    }))
    saveToStorage(get())
  },
  updateDocument: (document) => {
    set((state) => ({
      documents: state.documents.map((d) => (d.id === document.id ? document : d)),
    }))
    saveToStorage(get())
  },
  deleteDocument: (id) => {
    set((state) => ({
      documents: state.documents.filter((d) => d.id !== id),
    }))
    saveToStorage(get())
  },
  
  addClause: (clause) => {
    set((state) => ({
      clauses: [...state.clauses, clause],
    }))
    saveToStorage(get())
  },
  updateClause: (clause) => {
    set((state) => ({
      clauses: state.clauses.map((c) => (c.id === clause.id ? clause : c)),
    }))
    saveToStorage(get())
  },
  deleteClause: (id) => {
    set((state) => ({
      clauses: state.clauses.filter((c) => c.id !== id),
    }))
    saveToStorage(get())
  },
  
  addClauseBinding: (binding) => {
    set((state) => ({
      clauseBindings: [...state.clauseBindings, binding],
    }))
    saveToStorage(get())
  },
  updateClauseBinding: (binding) => {
    set((state) => ({
      clauseBindings: state.clauseBindings.map((b) => (b.id === binding.id ? binding : b)),
    }))
    saveToStorage(get())
  },
  deleteClauseBinding: (id) => {
    set((state) => ({
      clauseBindings: state.clauseBindings.filter((b) => b.id !== id),
    }))
    saveToStorage(get())
  },
  
  clearAll: () => {
    localStorage.removeItem(STORAGE_KEY)
    set(defaultState)
  },
}))

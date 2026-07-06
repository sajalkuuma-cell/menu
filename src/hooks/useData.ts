import { useCallback } from 'react';
import { useStore } from '../store/useStore';
import { Category, Source, Regulation, RegulationHistory } from '../types';
import { mockCategories, mockSources, mockRegulations, mockRegulationHistory } from '../lib/mockData';

const useMockData = () => {
  const {
    setCategories,
    setSources,
    setRegulations,
    setRegulationHistory,
  } = useStore();

  const fetchCategories = useCallback(async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    setCategories(mockCategories);
    return mockCategories;
  }, [setCategories]);

  const fetchSources = useCallback(async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    setSources(mockSources);
    return mockSources;
  }, [setSources]);

  const fetchRegulations = useCallback(async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    setRegulations(mockRegulations);
    return mockRegulations;
  }, [setRegulations]);

  const fetchRegulationById = useCallback(async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const regulation = mockRegulations.find((r) => r.id === id);
    if (!regulation) throw new Error('Regulation not found');
    
    const category = mockCategories.find((c) => c.id === regulation.category_id);
    const source = mockSources.find((s) => s.id === regulation.source_id);
    
    return {
      ...regulation,
      category,
      source,
    };
  }, []);

  const fetchRegulationHistory = useCallback(async (regulationId: string) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const history = mockRegulationHistory.filter((h) => h.regulation_id === regulationId);
    setRegulationHistory(history);
    return history;
  }, [setRegulationHistory]);

  const createCategory = useCallback(async (name: string) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      name,
      parent_id: null,
      created_at: new Date().toISOString(),
    };
    return newCategory;
  }, []);

  const updateCategory = useCallback(async (id: string, name: string) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const category = mockCategories.find((c) => c.id === id);
    if (!category) throw new Error('Category not found');
    return { ...category, name };
  }, []);

  const deleteCategory = useCallback(async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 200));
  }, []);

  const createSource = useCallback(async (source: Omit<Source, 'id' | 'created_at' | 'updated_at'>) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const newSource: Source = {
      ...source,
      id: `src-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return newSource;
  }, []);

  const updateSource = useCallback(async (id: string, source: Partial<Source>) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const existing = mockSources.find((s) => s.id === id);
    if (!existing) throw new Error('Source not found');
    return { ...existing, ...source, updated_at: new Date().toISOString() };
  }, []);

  const deleteSource = useCallback(async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 200));
  }, []);

  const createRegulation = useCallback(async (regulation: Omit<Regulation, 'id' | 'created_at' | 'updated_at'>) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const newRegulation: Regulation = {
      ...regulation,
      id: `reg-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return newRegulation;
  }, []);

  const updateRegulation = useCallback(async (id: string, regulation: Partial<Regulation>) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const existing = mockRegulations.find((r) => r.id === id);
    if (!existing) throw new Error('Regulation not found');
    return { ...existing, ...regulation, updated_at: new Date().toISOString() };
  }, []);

  const deleteRegulation = useCallback(async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 200));
  }, []);

  return {
    fetchCategories,
    fetchSources,
    fetchRegulations,
    fetchRegulationById,
    fetchRegulationHistory,
    createCategory,
    updateCategory,
    deleteCategory,
    createSource,
    updateSource,
    deleteSource,
    createRegulation,
    updateRegulation,
    deleteRegulation,
  };
};

export const useData = () => {
  const useMock = import.meta.env.VITE_USE_MOCK_DATA === 'true';
  return useMock ? useMockData() : useMockData();
};

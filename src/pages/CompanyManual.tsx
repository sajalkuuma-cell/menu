import { useState, useCallback } from 'react';
import { Layout } from '../components/Layout';
import { useStore } from '../store/useStore';
import { Clause, ClauseBinding } from '../types';
import { Search, Edit2, Save, X, FileText, ChevronDown, ChevronUp, Link2, Plus, BookOpen, CheckCircle2, ArrowRight, ChevronRight, Folder } from 'lucide-react';

export const CompanyManual = () => {
  const { documents, clauses, clauseBindings, documentCategories, updateClause, addClauseBinding } = useStore();
  
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedDoc, setSelectedDoc] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingClause, setEditingClause] = useState<Clause | null>(null);
  const [editForm, setEditForm] = useState({
    title: '',
    content: '',
    remarks: '',
  });
  const [expandedClauses, setExpandedClauses] = useState<Set<string>>(new Set());
  const [showBindModal, setShowBindModal] = useState(false);
  const [selectedCompanyClause, setSelectedCompanyClause] = useState<string>('');
  const [selectedParagraphText, setSelectedParagraphText] = useState('');
  const [selectedRegulatoryDoc, setSelectedRegulatoryDoc] = useState('');
  const [selectedRegulatoryClause, setSelectedRegulatoryClause] = useState('');
  const [bindNotes, setBindNotes] = useState('');
  const [searchRegulatoryClause, setSearchRegulatoryClause] = useState('');

  const companyCategories = documentCategories.filter((c) => c.type === 'company_manual');
  const regulatoryDocuments = documents.filter((d) => d.type === 'regulatory_rule');

  const filteredDocuments = selectedCategory
    ? documents.filter((d) => d.type === 'company_manual' && d.category_id === selectedCategory)
    : documents.filter((d) => d.type === 'company_manual');

  const filteredClauses = selectedDoc
    ? clauses.filter((c) => c.document_id === selectedDoc)
    : selectedCategory
    ? clauses.filter((c) => documents.find((d) => d.id === c.document_id)?.category_id === selectedCategory)
    : clauses.filter((c) => documents.find((d) => d.id === c.document_id)?.type === 'company_manual');

  const searchedClauses = searchQuery
    ? filteredClauses.filter(
        (c) =>
          c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : filteredClauses;

  const getDocumentName = (docId: string) => {
    return documents.find((d) => d.id === docId)?.name || '未知文档';
  };

  const getDocumentVersion = (docId: string) => {
    return documents.find((d) => d.id === docId)?.version || '';
  };

  const getCategoryName = (categoryId: string) => {
    return documentCategories.find((c) => c.id === categoryId)?.name || '未分类';
  };

  const getRegulatoryBindings = (companyClauseId: string) => {
    return clauseBindings
      .filter((b) => b.company_clause_id === companyClauseId)
      .map((b) => {
        const regulatoryClause = clauses.find((c) => c.id === b.regulatory_clause_id);
        const regulatoryDoc = documents.find((d) => d.id === regulatoryClause?.document_id);
        return {
          ...b,
          regulatoryClause,
          regulatoryDoc,
        };
      })
      .filter((b) => b.regulatoryClause);
  };

  const filteredRegulatoryClauses = selectedRegulatoryDoc
    ? clauses.filter((c) => c.document_id === selectedRegulatoryDoc)
    : clauses.filter((c) => documents.find((d) => d.id === c.document_id)?.type === 'regulatory_rule');

  const searchedRegulatoryClauses = searchRegulatoryClause
    ? filteredRegulatoryClauses.filter(
        (c) =>
          c.title.toLowerCase().includes(searchRegulatoryClause.toLowerCase()) ||
          c.content.toLowerCase().includes(searchRegulatoryClause.toLowerCase())
      )
    : filteredRegulatoryClauses;

  const handleEdit = (clause: Clause) => {
    setEditingClause(clause);
    setEditForm({
      title: clause.title,
      content: clause.content,
      remarks: clause.remarks,
    });
  };

  const handleSaveEdit = () => {
    if (!editingClause) return;
    
    const updatedClause: Clause = {
      ...editingClause,
      ...editForm,
      updated_at: new Date().toISOString(),
    };
    
    updateClause(updatedClause);
    setEditingClause(null);
    setEditForm({ title: '', content: '', remarks: '' });
  };

  const handleCancelEdit = () => {
    setEditingClause(null);
    setEditForm({ title: '', content: '', remarks: '' });
  };

  const toggleExpand = (clauseId: string) => {
    const newExpanded = new Set(expandedClauses);
    if (newExpanded.has(clauseId)) {
      newExpanded.delete(clauseId);
    } else {
      newExpanded.add(clauseId);
    }
    setExpandedClauses(newExpanded);
  };

  const handleParagraphSelect = useCallback((clause: Clause, paragraphText: string) => {
    setSelectedCompanyClause(clause.id);
    setSelectedParagraphText(paragraphText);
    setShowBindModal(true);
    setSelectedRegulatoryDoc('');
    setSelectedRegulatoryClause('');
    setBindNotes('');
  }, []);

  const handleBindSubmit = () => {
    if (!selectedCompanyClause || !selectedRegulatoryClause) {
      alert('请选择公司条款和局方规章条款');
      return;
    }

    const existingBinding = clauseBindings.find(
      (b) =>
        b.company_clause_id === selectedCompanyClause &&
        b.regulatory_clause_id === selectedRegulatoryClause
    );

    if (existingBinding) {
      alert('该绑定关系已存在');
      return;
    }

    const newBinding: ClauseBinding = {
      id: `binding-${Date.now()}`,
      company_clause_id: selectedCompanyClause,
      regulatory_clause_id: selectedRegulatoryClause,
      notes: bindNotes,
      created_at: new Date().toISOString(),
      created_by: null,
    };

    addClauseBinding(newBinding);
    closeBindModal();
  };

  const closeBindModal = () => {
    setShowBindModal(false);
    setSelectedCompanyClause('');
    setSelectedParagraphText('');
    setSelectedRegulatoryDoc('');
    setSelectedRegulatoryClause('');
    setBindNotes('');
    setSearchRegulatoryClause('');
  };

  const parseParagraphs = (content: string) => {
    return content.split(/\n\n+/).filter(p => p.trim());
  };

  const clearCategoryFilter = () => {
    setSelectedCategory('');
    setSelectedDoc('');
  };

  const clearDocFilter = () => {
    setSelectedDoc('');
  };

  return (
    <Layout title="公司手册">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm text-gray-500">浏览和编辑公司手册内容，查看并绑定对应的局方规章要求</h3>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Folder size={18} className="text-gray-500" />
            <span className="text-sm text-gray-600">选择路径：</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {!selectedCategory ? (
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setSelectedDoc('');
                }}
                className="input-field text-sm"
              >
                <option value="">请选择分类</option>
                {companyCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            ) : (
              <>
                <div className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-lg">
                  <span className="text-sm font-medium text-blue-700">{getCategoryName(selectedCategory)}</span>
                  <button
                    onClick={clearCategoryFilter}
                    className="ml-1 hover:text-blue-500"
                  >
                    <X size={14} />
                  </button>
                </div>
                <ChevronRight size={16} className="text-gray-400" />
                {!selectedDoc ? (
                  <select
                    value={selectedDoc}
                    onChange={(e) => setSelectedDoc(e.target.value)}
                    className="input-field text-sm"
                  >
                    <option value="">请选择手册</option>
                    {filteredDocuments.map((doc) => (
                      <option key={doc.id} value={doc.id}>{doc.name} ({doc.version})</option>
                    ))}
                  </select>
                ) : (
                  <>
                    <div className="flex items-center gap-1 px-3 py-1.5 bg-green-50 border border-green-200 rounded-lg">
                      <span className="text-sm font-medium text-green-700">
                        {getDocumentName(selectedDoc)} ({getDocumentVersion(selectedDoc)})
                      </span>
                      <button
                        onClick={clearDocFilter}
                        className="ml-1 hover:text-green-500"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
          </div>

          <div className="ml-auto relative max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索内容..."
              className="pl-9 pr-4 py-1.5 border border-gray-200 rounded-lg text-sm w-full"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {searchedClauses.length > 0 ? (
          searchedClauses.map((clause) => {
            const bindings = getRegulatoryBindings(clause.id);
            const isExpanded = expandedClauses.has(clause.id);
            const isEditing = editingClause?.id === clause.id;
            const paragraphs = parseParagraphs(clause.content);

            return (
              <div key={clause.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-white">{clause.title}</h2>
                      <p className="text-blue-100 text-sm">
                        {getCategoryName(documents.find((d) => d.id === clause.document_id)?.category_id || '')} → {getDocumentName(clause.document_id)} {getDocumentVersion(clause.document_id)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(clause)}
                        className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                        title="编辑"
                      >
                        <Edit2 size={16} />
                      </button>
                      {bindings.length > 0 && (
                        <button
                          onClick={() => toggleExpand(clause.id)}
                          className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                          title={isExpanded ? '收起规章' : '展开规章'}
                        >
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      )}
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                        bindings.length > 0
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {bindings.length > 0 ? `${bindings.length} 个规章` : '未绑定'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4">
                  {isEditing ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editForm.title}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                        className="input-field w-full"
                        placeholder="条款标题"
                      />
                      <textarea
                        value={editForm.content}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, content: e.target.value }))}
                        className="input-field w-full resize-none"
                        rows={8}
                        placeholder="条款内容"
                      />
                      <input
                        type="text"
                        value={editForm.remarks}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, remarks: e.target.value }))}
                        className="input-field w-full"
                        placeholder="备注说明（可选）"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleSaveEdit}
                          className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <Save size={14} />
                          保存
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="flex items-center gap-1 px-3 py-1.5 bg-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-300 transition-colors"
                        >
                          <X size={14} />
                          取消
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {paragraphs.length > 0 ? (
                        paragraphs.map((paragraph, idx) => (
                          <div
                            key={idx}
                            className="relative group"
                          >
                            <p className="text-sm text-gray-600 leading-relaxed">
                              {paragraph}
                            </p>
                            <button
                              onClick={() => handleParagraphSelect(clause, paragraph)}
                              className="absolute right-0 top-0 opacity-0 group-hover:opacity-100 transition-opacity p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg"
                              title="绑定此段落"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-gray-600 leading-relaxed">{clause.content}</p>
                      )}
                      {clause.remarks && (
                        <p className="text-xs text-gray-500 bg-gray-50 rounded px-3 py-2">
                          备注：{clause.remarks}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {isExpanded && bindings.length > 0 && (
                  <div className="border-t border-gray-100">
                    <div className="bg-green-50 px-6 py-3 border-b border-green-100">
                      <div className="flex items-center gap-2">
                        <Link2 size={16} className="text-green-600" />
                        <span className="text-sm font-medium text-green-700">对应局方规章要求</span>
                      </div>
                    </div>
                    <div className="p-4 space-y-3">
                      {bindings.map((binding) => (
                        <div
                          key={binding.id}
                          className="bg-white border border-green-100 rounded-lg p-4 shadow-sm"
                        >
                          <h4 className="font-medium text-green-800 mb-2">
                            {binding.regulatoryClause?.title}
                          </h4>
                          <p className="text-sm text-green-600 whitespace-pre-wrap leading-relaxed">
                            {binding.regulatoryClause?.content}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <p className="text-xs text-green-500">
                              来源：{binding.regulatoryDoc?.name} ({binding.regulatoryDoc?.version})
                            </p>
                            {binding.notes && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-200 text-green-700">
                                {binding.notes}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <FileText size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">暂无条款数据</p>
            <button
              onClick={() => window.location.href = '/manual-import'}
              className="mt-4 btn-primary"
            >
              导入手册
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-6 border border-blue-100">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">使用说明</h3>
        <ul className="text-sm text-gray-600 space-y-2">
          <li>• 通过顶部路径选择器逐级筛选：分类 → 手册</li>
          <li>• 悬停在段落右侧会出现绑定图标，点击可将该段落与局方规章绑定</li>
          <li>• 点击编辑图标可修改条款标题、内容和备注</li>
          <li>• 点击展开图标可查看该条款已绑定的局方规章要求</li>
          <li>• 绿色标签表示已绑定规章，灰色标签表示未绑定</li>
        </ul>
      </div>

      {showBindModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-3xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">绑定段落到局方规章</h2>
              <button
                onClick={closeBindModal}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh]">
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">选中的段落内容</label>
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">
                    {selectedParagraphText || '未选择段落'}
                  </p>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">选择局方规章 <span className="text-red-500">*</span></label>
                <select
                  value={selectedRegulatoryDoc}
                  onChange={(e) => {
                    setSelectedRegulatoryDoc(e.target.value);
                    setSelectedRegulatoryClause('');
                  }}
                  className="input-field w-full"
                >
                  <option value="">请选择局方规章</option>
                  {regulatoryDocuments.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name} ({doc.version})
                    </option>
                  ))}
                </select>
              </div>

              {selectedRegulatoryDoc && (
                <>
                  <div className="relative mb-4">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={searchRegulatoryClause}
                      onChange={(e) => setSearchRegulatoryClause(e.target.value)}
                      placeholder="搜索规章条款..."
                      className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-full"
                    />
                  </div>

                  <div className="max-h-[300px] overflow-y-auto space-y-2">
                    {searchedRegulatoryClauses.length > 0 ? (
                      searchedRegulatoryClauses.map((clause) => (
                        <div
                          key={clause.id}
                          onClick={() => setSelectedRegulatoryClause(clause.id)}
                          className={`p-3 rounded-lg border cursor-pointer transition-all ${
                            selectedRegulatoryClause === clause.id
                              ? 'border-green-500 bg-green-100 shadow-sm'
                              : 'border-gray-200 bg-white hover:border-green-200 hover:bg-green-50'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            {selectedRegulatoryClause === clause.id && (
                              <CheckCircle2 size={16} className="text-green-600" />
                            )}
                            <span className="font-medium text-gray-800 text-sm">{clause.title}</span>
                          </div>
                          <p className="text-xs text-gray-500 whitespace-pre-wrap line-clamp-3">
                            {clause.content}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500 text-sm">
                        未找到匹配的规章条款
                      </div>
                    )}
                  </div>
                </>
              )}

              {!selectedRegulatoryDoc && (
                <div className="text-center py-8 text-gray-400">
                  <BookOpen size={32} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">请先选择局方规章</p>
                </div>
              )}

              {(selectedCompanyClause && selectedRegulatoryClause) && (() => {
                const regulatoryClause = clauses.find((c) => c.id === selectedRegulatoryClause);
                const regulatoryDoc = documents.find((d) => d.id === regulatoryClause?.document_id);
                return (
                  <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2 mb-3">
                      <ArrowRight size={16} className="text-green-600" />
                      <span className="text-sm font-medium text-green-700">绑定确认</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white p-3 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">公司手册段落</p>
                        <p className="text-sm text-gray-800 line-clamp-2">{selectedParagraphText}</p>
                      </div>
                      <div className="bg-white p-3 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">局方规章条款</p>
                        <p className="text-sm text-green-700">{regulatoryClause?.title}</p>
                        <p className="text-xs text-gray-500 mt-1">来自: {regulatoryDoc?.name}</p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">备注说明</label>
                <textarea
                  value={bindNotes}
                  onChange={(e) => setBindNotes(e.target.value)}
                  placeholder="请输入绑定说明（可选）..."
                  rows={3}
                  className="input-field resize-none w-full"
                ></textarea>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-gray-100">
              <button
                type="button"
                onClick={closeBindModal}
                className="btn-secondary"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleBindSubmit}
                className="btn-primary"
                disabled={!selectedCompanyClause || !selectedRegulatoryClause}
              >
                <CheckCircle2 size={18} className="mr-2" />
                确认绑定
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

import { useState, useCallback } from 'react';
import { Layout } from '../components/Layout';
import { useStore } from '../store/useStore';
import { Clause, ClauseBinding } from '../types';
import { Search, Edit2, Save, X, FileText, ChevronDown, ChevronUp, Link2, Plus, BookOpen, CheckCircle2, ArrowRight, ChevronRight, Folder } from 'lucide-react';

export const RegulatoryRules = () => {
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
  const [selectedRegulatoryClause, setSelectedRegulatoryClause] = useState<string>('');
  const [selectedParagraphText, setSelectedParagraphText] = useState('');
  const [selectedCompanyDoc, setSelectedCompanyDoc] = useState('');
  const [selectedCompanyClause, setSelectedCompanyClause] = useState('');
  const [bindNotes, setBindNotes] = useState('');
  const [searchCompanyClause, setSearchCompanyClause] = useState('');

  const regulatoryCategories = documentCategories.filter((c) => c.type === 'regulatory_rule');
  const companyDocuments = documents.filter((d) => d.type === 'company_manual');

  const filteredDocuments = selectedCategory
    ? documents.filter((d) => d.type === 'regulatory_rule' && d.category_id === selectedCategory)
    : documents.filter((d) => d.type === 'regulatory_rule');

  const filteredClauses = selectedDoc
    ? clauses.filter((c) => c.document_id === selectedDoc)
    : selectedCategory
    ? clauses.filter((c) => documents.find((d) => d.id === c.document_id)?.category_id === selectedCategory)
    : clauses.filter((c) => documents.find((d) => d.id === c.document_id)?.type === 'regulatory_rule');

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

  const getCompanyBindings = (regulatoryClauseId: string) => {
    return clauseBindings
      .filter((b) => b.regulatory_clause_id === regulatoryClauseId)
      .map((b) => {
        const companyClause = clauses.find((c) => c.id === b.company_clause_id);
        const companyDoc = documents.find((d) => d.id === companyClause?.document_id);
        return {
          ...b,
          companyClause,
          companyDoc,
        };
      })
      .filter((b) => b.companyClause);
  };

  const filteredCompanyClauses = selectedCompanyDoc
    ? clauses.filter((c) => c.document_id === selectedCompanyDoc)
    : clauses.filter((c) => documents.find((d) => d.id === c.document_id)?.type === 'company_manual');

  const searchedCompanyClauses = searchCompanyClause
    ? filteredCompanyClauses.filter(
        (c) =>
          c.title.toLowerCase().includes(searchCompanyClause.toLowerCase()) ||
          c.content.toLowerCase().includes(searchCompanyClause.toLowerCase())
      )
    : filteredCompanyClauses;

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
    setSelectedRegulatoryClause(clause.id);
    setSelectedParagraphText(paragraphText);
    setShowBindModal(true);
    setSelectedCompanyDoc('');
    setSelectedCompanyClause('');
    setBindNotes('');
  }, []);

  const handleBindSubmit = () => {
    if (!selectedRegulatoryClause || !selectedCompanyClause) {
      alert('请选择规章条款和公司条款');
      return;
    }

    const existingBinding = clauseBindings.find(
      (b) =>
        b.regulatory_clause_id === selectedRegulatoryClause &&
        b.company_clause_id === selectedCompanyClause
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
    setSelectedRegulatoryClause('');
    setSelectedParagraphText('');
    setSelectedCompanyDoc('');
    setSelectedCompanyClause('');
    setBindNotes('');
    setSearchCompanyClause('');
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
    <Layout title="局方规章">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm text-gray-500">浏览和编辑局方规章内容，查看并绑定对应的公司手册条款</h3>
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
                {regulatoryCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            ) : (
              <>
                <div className="flex items-center gap-1 px-3 py-1.5 bg-purple-50 border border-purple-200 rounded-lg">
                  <span className="text-sm font-medium text-purple-700">{getCategoryName(selectedCategory)}</span>
                  <button
                    onClick={clearCategoryFilter}
                    className="ml-1 hover:text-purple-500"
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
                    <option value="">请选择规章</option>
                    {filteredDocuments.map((doc) => (
                      <option key={doc.id} value={doc.id}>{doc.name} ({doc.version})</option>
                    ))}
                  </select>
                ) : (
                  <>
                    <div className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-lg">
                      <span className="text-sm font-medium text-blue-700">
                        {getDocumentName(selectedDoc)} ({getDocumentVersion(selectedDoc)})
                      </span>
                      <button
                        onClick={clearDocFilter}
                        className="ml-1 hover:text-blue-500"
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
            const bindings = getCompanyBindings(clause.id);
            const isExpanded = expandedClauses.has(clause.id);
            const isEditing = editingClause?.id === clause.id;
            const paragraphs = parseParagraphs(clause.content);

            return (
              <div key={clause.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-white">{clause.title}</h2>
                      <p className="text-purple-100 text-sm">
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
                          title={isExpanded ? '收起公司条款' : '展开公司条款'}
                        >
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      )}
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                        bindings.length > 0
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {bindings.length > 0 ? `${bindings.length} 个条款` : '未绑定'}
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
                        placeholder="规章标题"
                      />
                      <textarea
                        value={editForm.content}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, content: e.target.value }))}
                        className="input-field w-full resize-none"
                        rows={8}
                        placeholder="规章内容"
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
                              className="absolute right-0 top-0 opacity-0 group-hover:opacity-100 transition-opacity p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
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
                    <div className="bg-blue-50 px-6 py-3 border-b border-blue-100">
                      <div className="flex items-center gap-2">
                        <Link2 size={16} className="text-blue-600" />
                        <span className="text-sm font-medium text-blue-700">对应的公司手册条款</span>
                      </div>
                    </div>
                    <div className="p-4 space-y-3">
                      {bindings.map((binding) => (
                        <div
                          key={binding.id}
                          className="bg-white border border-blue-100 rounded-lg p-4 shadow-sm"
                        >
                          <h4 className="font-medium text-blue-800 mb-2">
                            {binding.companyClause?.title}
                          </h4>
                          <p className="text-sm text-blue-600 whitespace-pre-wrap leading-relaxed">
                            {binding.companyClause?.content}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <p className="text-xs text-blue-500">
                              来源：{binding.companyDoc?.name} ({binding.companyDoc?.version})
                            </p>
                            {binding.notes && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-200 text-blue-700">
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
            <p className="text-gray-500">暂无规章数据</p>
            <button
              onClick={() => window.location.href = '/manual-import'}
              className="mt-4 btn-primary"
            >
              导入手册
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-6 border border-purple-100">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">使用说明</h3>
        <ul className="text-sm text-gray-600 space-y-2">
          <li>• 通过顶部路径选择器逐级筛选：分类 → 规章</li>
          <li>• 悬停在段落右侧会出现绑定图标，点击可将该段落与公司手册条款绑定</li>
          <li>• 点击编辑图标可修改规章标题、内容和备注</li>
          <li>• 点击展开图标可查看该规章已绑定的公司手册条款</li>
          <li>• 蓝色标签表示已绑定公司条款，灰色标签表示未绑定</li>
        </ul>
      </div>

      {showBindModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-3xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">绑定段落到公司手册条款</h2>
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
                <div className="bg-purple-50 border border-purple-100 rounded-lg p-4">
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">
                    {selectedParagraphText || '未选择段落'}
                  </p>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">选择公司手册 <span className="text-red-500">*</span></label>
                <select
                  value={selectedCompanyDoc}
                  onChange={(e) => {
                    setSelectedCompanyDoc(e.target.value);
                    setSelectedCompanyClause('');
                  }}
                  className="input-field w-full"
                >
                  <option value="">请选择公司手册</option>
                  {companyDocuments.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name} ({doc.version})
                    </option>
                  ))}
                </select>
              </div>

              {selectedCompanyDoc && (
                <>
                  <div className="relative mb-4">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={searchCompanyClause}
                      onChange={(e) => setSearchCompanyClause(e.target.value)}
                      placeholder="搜索公司条款..."
                      className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-full"
                    />
                  </div>

                  <div className="max-h-[300px] overflow-y-auto space-y-2">
                    {searchedCompanyClauses.length > 0 ? (
                      searchedCompanyClauses.map((clause) => (
                        <div
                          key={clause.id}
                          onClick={() => setSelectedCompanyClause(clause.id)}
                          className={`p-3 rounded-lg border cursor-pointer transition-all ${
                            selectedCompanyClause === clause.id
                              ? 'border-blue-500 bg-blue-100 shadow-sm'
                              : 'border-gray-200 bg-white hover:border-blue-200 hover:bg-blue-50'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            {selectedCompanyClause === clause.id && (
                              <CheckCircle2 size={16} className="text-blue-600" />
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
                        未找到匹配的公司条款
                      </div>
                    )}
                  </div>
                </>
              )}

              {!selectedCompanyDoc && (
                <div className="text-center py-8 text-gray-400">
                  <BookOpen size={32} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">请先选择公司手册</p>
                </div>
              )}

              {(selectedRegulatoryClause && selectedCompanyClause) && (() => {
                const companyClause = clauses.find((c) => c.id === selectedCompanyClause);
                const companyDoc = documents.find((d) => d.id === companyClause?.document_id);
                return (
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center gap-2 mb-3">
                      <ArrowRight size={16} className="text-blue-600" />
                      <span className="text-sm font-medium text-blue-700">绑定确认</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white p-3 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">局方规章段落</p>
                        <p className="text-sm text-gray-800 line-clamp-2">{selectedParagraphText}</p>
                      </div>
                      <div className="bg-white p-3 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">公司手册条款</p>
                        <p className="text-sm text-blue-700">{companyClause?.title}</p>
                        <p className="text-xs text-gray-500 mt-1">来自: {companyDoc?.name}</p>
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
                disabled={!selectedRegulatoryClause || !selectedCompanyClause}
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

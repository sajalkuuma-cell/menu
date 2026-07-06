import { useState } from 'react';
import { Layout } from '../components/Layout';
import { useStore } from '../store/useStore';
import { Link2, Plus, Search, Trash2, ArrowRight, BookOpen, ChevronDown, ChevronUp, X, CheckCircle2 } from 'lucide-react';

export const ClauseBinding = () => {
  const { documents, clauses, clauseBindings, addClauseBinding, deleteClauseBinding } = useStore();
  
  const [showModal, setShowModal] = useState(false);
  const [selectedCompanyDoc, setSelectedCompanyDoc] = useState('');
  const [selectedCompanyClause, setSelectedCompanyClause] = useState('');
  const [selectedRegulatoryDoc, setSelectedRegulatoryDoc] = useState('');
  const [selectedRegulatoryClause, setSelectedRegulatoryClause] = useState('');
  const [notes, setNotes] = useState('');
  const [searchCompanyClause, setSearchCompanyClause] = useState('');
  const [searchRegulatoryClause, setSearchRegulatoryClause] = useState('');
  const [expandedCompanyClause, setExpandedCompanyClause] = useState<string | null>(null);
  const [expandedRegulatoryClause, setExpandedRegulatoryClause] = useState<string | null>(null);

  const companyDocuments = documents.filter((d) => d.type === 'company_manual');
  const regulatoryDocuments = documents.filter((d) => d.type === 'regulatory_rule');

  const filteredCompanyClauses = selectedCompanyDoc
    ? clauses.filter((c) => c.document_id === selectedCompanyDoc)
    : [];

  const filteredRegulatoryClauses = selectedRegulatoryDoc
    ? clauses.filter((c) => c.document_id === selectedRegulatoryDoc)
    : [];

  const searchedCompanyClauses = searchCompanyClause
    ? filteredCompanyClauses.filter(
        (c) =>
          c.title.toLowerCase().includes(searchCompanyClause.toLowerCase()) ||
          c.content.toLowerCase().includes(searchCompanyClause.toLowerCase())
      )
    : filteredCompanyClauses;

  const searchedRegulatoryClauses = searchRegulatoryClause
    ? filteredRegulatoryClauses.filter(
        (c) =>
          c.title.toLowerCase().includes(searchRegulatoryClause.toLowerCase()) ||
          c.content.toLowerCase().includes(searchRegulatoryClause.toLowerCase())
      )
    : filteredRegulatoryClauses;

  const getDocumentName = (docId: string) => {
    return documents.find((d) => d.id === docId)?.name || '未知文档';
  };

  const getDocumentVersion = (docId: string) => {
    return documents.find((d) => d.id === docId)?.version || '';
  };

  const getCompanyClauseInfo = (clauseId: string) => {
    const clause = clauses.find((c) => c.id === clauseId);
    if (!clause) return null;
    const doc = documents.find((d) => d.id === clause.document_id);
    return { clause, doc };
  };

  const getRegulatoryClauseInfo = (clauseId: string) => {
    const clause = clauses.find((c) => c.id === clauseId);
    if (!clause) return null;
    const doc = documents.find((d) => d.id === clause.document_id);
    return { clause, doc };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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

    const newBinding = {
      id: `binding-${Date.now()}`,
      company_clause_id: selectedCompanyClause,
      regulatory_clause_id: selectedRegulatoryClause,
      notes,
      created_at: new Date().toISOString(),
      created_by: null,
    };

    addClauseBinding(newBinding);
    resetModal();
  };

  const handleDelete = (bindingId: string) => {
    if (window.confirm('确定要删除这个绑定关系吗？')) {
      deleteClauseBinding(bindingId);
    }
  };

  const resetModal = () => {
    setShowModal(false);
    setSelectedCompanyDoc('');
    setSelectedCompanyClause('');
    setSelectedRegulatoryDoc('');
    setSelectedRegulatoryClause('');
    setNotes('');
    setSearchCompanyClause('');
    setSearchRegulatoryClause('');
  };

  return (
    <Layout title="条款绑定">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm text-gray-500">建立公司手册条款与局方规章条款的绑定关系</h3>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 btn-primary"
        >
          <Plus size={18} />
          <span>新建绑定</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-4">
          <div className="flex items-center gap-3">
            <Link2 size={24} className="text-white" />
            <div>
              <h2 className="text-lg font-semibold text-white">已建立的绑定关系</h2>
              <p className="text-primary-100 text-sm">共 {clauseBindings.length} 条绑定</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>序号</th>
                <th>公司手册条款</th>
                <th>来源文档</th>
                <th>局方规章条款</th>
                <th>来源规章</th>
                <th>备注</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {clauseBindings.length > 0 ? (
                clauseBindings.map((binding, index) => {
                  const companyInfo = getCompanyClauseInfo(binding.company_clause_id);
                  const regulatoryInfo = getRegulatoryClauseInfo(binding.regulatory_clause_id);

                  return (
                    <tr key={binding.id}>
                      <td>{index + 1}</td>
                      <td>
                        <div>
                          <span className="font-medium text-gray-800">
                            {companyInfo?.clause?.title}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="text-sm text-gray-500">
                          {companyInfo?.doc?.name} ({companyInfo?.doc?.version})
                        </span>
                      </td>
                      <td>
                        <div>
                          <span className="font-medium text-green-700">
                            {regulatoryInfo?.clause?.title}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="text-sm text-gray-500">
                          {regulatoryInfo?.doc?.name} ({regulatoryInfo?.doc?.version})
                        </span>
                      </td>
                      <td>
                        {binding.notes ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-700">
                            {binding.notes}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-sm">-</span>
                        )}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleDelete(binding.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="删除"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <Link2 size={48} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500">暂无绑定关系</p>
                    <button
                      onClick={() => setShowModal(true)}
                      className="mt-4 btn-primary"
                    >
                      建立第一个绑定
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-5xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">新建条款绑定</h2>
              <button
                onClick={resetModal}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh]">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-6 h-6 bg-blue-100 text-blue-600 rounded-full text-sm font-medium">1</span>
                    选择公司手册
                  </h3>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">选择文档 <span className="text-red-500">*</span></label>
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
                          placeholder="搜索条款..."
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
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  {selectedCompanyClause === clause.id && (
                                    <CheckCircle2 size={16} className="text-blue-600" />
                                  )}
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setExpandedCompanyClause(expandedCompanyClause === clause.id ? null : clause.id);
                                  }}
                                  className="p-1 text-gray-400 hover:text-gray-600"
                                >
                                  {expandedCompanyClause === clause.id ? (
                                    <ChevronUp size={16} />
                                  ) : (
                                    <ChevronDown size={16} />
                                  )}
                                </button>
                              </div>
                              <h4 className="font-medium text-gray-800 text-sm mt-2">{clause.title}</h4>
                              {expandedCompanyClause === clause.id && (
                                <div className="mt-2 pt-2 border-t border-gray-100">
                                  <p className="text-xs text-gray-500 whitespace-pre-wrap line-clamp-5">{clause.content}</p>
                                </div>
                              )}
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8 text-gray-500 text-sm">
                            未找到匹配的条款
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
                </div>

                <div className="flex flex-col items-center justify-center">
                  <div className="bg-gray-100 rounded-full p-4 mb-4">
                    <ArrowRight size={32} className="text-primary-600" />
                  </div>
                  <p className="text-sm text-gray-500 text-center">绑定关系</p>
                  {selectedCompanyClause && selectedRegulatoryClause && (
                    <div className="mt-4 px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-xs text-green-700 text-center">已选择待绑定条款</p>
                    </div>
                  )}
                </div>

                <div className="bg-green-50 rounded-xl p-5 border border-green-100">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-6 h-6 bg-green-100 text-green-600 rounded-full text-sm font-medium">2</span>
                    选择局方规章
                  </h3>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">选择规章 <span className="text-red-500">*</span></label>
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
                          placeholder="搜索条款..."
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
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  {selectedRegulatoryClause === clause.id && (
                                    <CheckCircle2 size={16} className="text-green-600" />
                                  )}
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setExpandedRegulatoryClause(expandedRegulatoryClause === clause.id ? null : clause.id);
                                  }}
                                  className="p-1 text-gray-400 hover:text-gray-600"
                                >
                                  {expandedRegulatoryClause === clause.id ? (
                                    <ChevronUp size={16} />
                                  ) : (
                                    <ChevronDown size={16} />
                                  )}
                                </button>
                              </div>
                              <h4 className="font-medium text-gray-800 text-sm mt-2">{clause.title}</h4>
                              {expandedRegulatoryClause === clause.id && (
                                <div className="mt-2 pt-2 border-t border-gray-100">
                                  <p className="text-xs text-gray-500 whitespace-pre-wrap line-clamp-5">{clause.content}</p>
                                </div>
                              )}
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8 text-gray-500 text-sm">
                            未找到匹配的条款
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
                </div>
              </div>

              {(selectedCompanyClause || selectedRegulatoryClause) && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedCompanyClause && (() => {
                      const info = getCompanyClauseInfo(selectedCompanyClause);
                      return (
                        <div className="bg-white p-3 rounded-lg border border-blue-100">
                          <p className="text-xs text-blue-600 font-medium mb-1">已选公司条款</p>
                          <p className="text-sm text-gray-800">
                            {info?.clause?.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            来自: {info?.doc?.name}
                          </p>
                        </div>
                      );
                    })()}
                    {selectedRegulatoryClause && (() => {
                      const info = getRegulatoryClauseInfo(selectedRegulatoryClause);
                      return (
                        <div className="bg-white p-3 rounded-lg border border-green-100">
                          <p className="text-xs text-green-600 font-medium mb-1">已选规章条款</p>
                          <p className="text-sm text-gray-800">
                            {info?.clause?.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            来自: {info?.doc?.name}
                          </p>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">备注说明</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="请输入绑定说明（可选）..."
                  rows={3}
                  className="input-field resize-none w-full"
                ></textarea>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-gray-100">
              <button
                type="button"
                onClick={resetModal}
                className="btn-secondary"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSubmit}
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

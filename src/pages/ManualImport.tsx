import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { useStore } from '../store/useStore';
import { DocumentType, Document, Clause, DocumentCategory } from '../types';
import { Upload, FileText, Edit2, Trash2, ChevronDown, ChevronUp, BookOpen, FileCheck, File, X, Loader2, CheckCircle2, AlertCircle, Plus, Folder, Settings } from 'lucide-react';
import { parsePDF, parseWord, getFileExtension, isSupportedFileType, getFileTypeName, type ParseResult, type ParsedClause } from '../lib/fileParser';

export const ManualImport = () => {
  const { documents, clauses, documentCategories, addDocument, updateDocument, deleteDocument, addClause, deleteClause, addDocumentCategory, updateDocumentCategory, deleteDocumentCategory } = useStore();
  
  const [activeTab, setActiveTab] = useState<'company' | 'regulatory'>('company');
  const [expandedDoc, setExpandedDoc] = useState<string | null>(null);
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentDocument, setCurrentDocument] = useState<Document | null>(null);
  const [currentCategory, setCurrentCategory] = useState<DocumentCategory | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'company_manual' as DocumentType,
    category_id: '',
    version: '',
    description: '',
  });
  const [categoryFormData, setCategoryFormData] = useState({
    name: '',
    type: 'company_manual' as DocumentType,
  });

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isParsing, setIsParsing] = useState(false);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [selectedClauses, setSelectedClauses] = useState<boolean[]>([]);

  const companyDocuments = documents.filter((d) => d.type === 'company_manual');
  const regulatoryDocuments = documents.filter((d) => d.type === 'regulatory_rule');
  const companyCategories = documentCategories.filter((c) => c.type === 'company_manual');
  const regulatoryCategories = documentCategories.filter((c) => c.type === 'regulatory_rule');

  const getCategoryName = (categoryId: string) => {
    return documentCategories.find((c) => c.id === categoryId)?.name || '未分类';
  };

  const handleOpenModal = (document?: Document) => {
    if (document) {
      setIsEditing(true);
      setCurrentDocument(document);
      setFormData({
        name: document.name,
        type: document.type,
        category_id: document.category_id,
        version: document.version,
        description: document.description,
      });
    } else {
      setIsEditing(false);
      setCurrentDocument(null);
      setFormData({
        name: '',
        type: activeTab === 'company' ? 'company_manual' : 'regulatory_rule',
        category_id: '',
        version: '',
        description: '',
      });
    }
    setShowDocumentModal(true);
  };

  const handleCloseModal = () => {
    setShowDocumentModal(false);
    setIsEditing(false);
    setCurrentDocument(null);
    setFormData({
      name: '',
      type: 'company_manual',
      category_id: '',
      version: '',
      description: '',
    });
  };

  const handleOpenCategoryModal = (category?: DocumentCategory) => {
    if (category) {
      setIsEditing(true);
      setCurrentCategory(category);
      setCategoryFormData({
        name: category.name,
        type: category.type,
      });
    } else {
      setIsEditing(false);
      setCurrentCategory(null);
      setCategoryFormData({
        name: '',
        type: activeTab === 'company' ? 'company_manual' : 'regulatory_rule',
      });
    }
    setShowCategoryModal(true);
  };

  const handleCloseCategoryModal = () => {
    setShowCategoryModal(false);
    setIsEditing(false);
    setCurrentCategory(null);
    setCategoryFormData({
      name: '',
      type: 'company_manual',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing && currentDocument) {
      const updated: Document = {
        ...currentDocument,
        ...formData,
        updated_at: new Date().toISOString(),
      };
      updateDocument(updated);
    } else {
      const newDoc: Document = {
        ...formData,
        id: `doc-${Date.now()}`,
        file_path: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      addDocument(newDoc);
    }
    handleCloseModal();
  };

  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing && currentCategory) {
      const updated: DocumentCategory = {
        ...currentCategory,
        ...categoryFormData,
        updated_at: new Date().toISOString(),
      };
      updateDocumentCategory(updated);
    } else {
      const newCategory: DocumentCategory = {
        ...categoryFormData,
        id: `cat-${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      addDocumentCategory(newCategory);
    }
    handleCloseCategoryModal();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这个文档吗？关联的条款也会被删除')) {
      deleteDocument(id);
      clauses.forEach(c => {
        if (c.document_id === id) {
          deleteClause(c.id);
        }
      });
    }
  };

  const handleDeleteCategory = (id: string) => {
    const hasDocuments = documents.some(d => d.category_id === id);
    if (hasDocuments) {
      alert('该分类下存在文档，无法删除');
      return;
    }
    if (window.confirm('确定要删除这个分类吗？')) {
      deleteDocumentCategory(id);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const processFile = async (file: File) => {
    if (!isSupportedFileType(file.name)) {
      setUploadError(`不支持的文件类型：${getFileTypeName(file.name)}。请上传 PDF、Word (doc/docx) 格式的文件。`);
      return;
    }

    setShowUploadModal(true);
    setUploadProgress(0);
    setIsParsing(true);
    setParseResult(null);
    setUploadError(null);

    try {
      setUploadProgress(20);

      const ext = getFileExtension(file.name);
      let result: ParseResult;

      if (ext === 'pdf') {
        result = await parsePDF(file);
      } else {
        result = await parseWord(file);
      }

      setUploadProgress(100);
      setParseResult(result);
      setSelectedClauses(result.clauses.map(() => true));

    } catch (error) {
      console.error('File parsing error:', error);
      setUploadError('文件解析失败，请确保文件格式正确且未损坏。');
    } finally {
      setIsParsing(false);
    }
  };

  const handleImport = () => {
    if (!parseResult) return;

    const selected = parseResult.clauses.filter((_, index) => selectedClauses[index]);
    
    const newDoc: Document = {
      id: `doc-${Date.now()}`,
      name: formData.name || parseResult.documentName,
      type: activeTab === 'company' ? 'company_manual' : 'regulatory_rule',
      category_id: formData.category_id,
      version: formData.version || 'V1.0',
      description: formData.description || `${selected.length} 条条款已导入`,
      file_path: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    addDocument(newDoc);

    selected.forEach((clause: ParsedClause) => {
      const newClause: Clause = {
        id: `clause-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        document_id: newDoc.id,
        chapter: clause.chapter,
        clause_number: clause.clause_number,
        title: clause.title,
        content: clause.content,
        remarks: '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      addClause(newClause);
    });

    setShowUploadModal(false);
    setParseResult(null);
    setSelectedClauses([]);
  };

  const toggleClauseSelection = (index: number) => {
    setSelectedClauses((prev) => {
      const newSelection = [...prev];
      newSelection[index] = !newSelection[index];
      return newSelection;
    });
  };

  const toggleAllClauses = () => {
    const allSelected = selectedClauses.every((s) => s);
    setSelectedClauses(parseResult?.clauses.map(() => !allSelected) || []);
  };

  const renderDocuments = (docs: Document[]) => (
    <div className="space-y-4">
      {docs.length > 0 ? (
        docs.map((doc) => {
          const docClauses = clauses.filter(c => c.document_id === doc.id);
          return (
            <div
              key={doc.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
            >
              <button
                onClick={() => setExpandedDoc(expandedDoc === doc.id ? null : doc.id)}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center">
                    <BookOpen size={24} className="text-primary-600" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-800">{doc.name}</h3>
                    <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {doc.version}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        {getCategoryName(doc.category_id)}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                        {docClauses.length} 条条款
                      </span>
                      <span>创建于 {formatDate(doc.created_at)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenModal(doc);
                    }}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="编辑"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(doc.id);
                    }}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="删除"
                  >
                    <Trash2 size={16} />
                  </button>
                  {expandedDoc === doc.id ? (
                    <ChevronUp size={20} className="text-gray-400" />
                  ) : (
                    <ChevronDown size={20} className="text-gray-400" />
                  )}
                </div>
              </button>

              {expandedDoc === doc.id && (
                <div className="px-4 pb-4">
                  <div className="pt-4 border-t border-gray-100">
                    {doc.description && (
                      <div className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3 mb-4">
                        {doc.description}
                      </div>
                    )}
                    {docClauses.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-xs font-medium text-gray-500 mb-2">条款列表</h4>
                        <div className="space-y-1">
                          {docClauses.slice(0, 5).map(c => (
                            <div key={c.id} className="text-xs text-gray-600 bg-gray-50 rounded px-2 py-1">
                              [{c.chapter} {c.clause_number}] {c.title}
                            </div>
                          ))}
                          {docClauses.length > 5 && (
                            <div className="text-xs text-gray-400 text-center py-1">
                              还有 {docClauses.length - 5} 条条款...
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <FileText size={14} />
                        更新于 {formatDate(doc.updated_at)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })
      ) : (
        <div className="text-center py-12">
          <BookOpen size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">暂无{activeTab === 'company' ? '公司手册' : '局方规章'}</p>
        </div>
      )}
    </div>
  );

  return (
    <Layout title="手册导入">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm text-gray-500">管理公司手册和局方规章的导入与维护</h3>
        </div>
        <button
          onClick={() => handleOpenCategoryModal()}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <Settings size={16} />
          <span>管理分类</span>
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab('company')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors ${
            activeTab === 'company'
              ? 'bg-primary-600 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          <FileCheck size={18} />
          <span>公司手册</span>
          <span className={`px-2 py-0.5 rounded-full text-xs ${
            activeTab === 'company' ? 'bg-white/20' : 'bg-gray-100'
          }`}>
            {companyDocuments.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('regulatory')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors ${
            activeTab === 'regulatory'
              ? 'bg-primary-600 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          <Upload size={18} />
          <span>局方规章</span>
          <span className={`px-2 py-0.5 rounded-full text-xs ${
            activeTab === 'regulatory' ? 'bg-white/20' : 'bg-gray-100'
          }`}>
            {regulatoryDocuments.length}
          </span>
        </button>
      </div>

      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Folder size={20} className="text-gray-500" />
            <span className="text-sm font-medium text-gray-700">文档分类</span>
          </div>
          <button
            onClick={() => handleOpenCategoryModal()}
            className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700"
          >
            <Plus size={14} />
            添加分类
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {(activeTab === 'company' ? companyCategories : regulatoryCategories).map((cat) => (
            <span
              key={cat.id}
              className="inline-flex items-center gap-1 px-3 py-1 bg-white border border-gray-200 rounded-full text-sm text-gray-700"
            >
              {cat.name}
              <button
                onClick={() => handleDeleteCategory(cat.id)}
                className="hover:text-red-500 transition-colors"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => document.getElementById('file-input')?.click()}
        className="bg-gradient-to-br from-primary-50 to-blue-50 border-2 border-dashed border-primary-300 rounded-xl p-8 mb-6 cursor-pointer hover:border-primary-400 hover:bg-primary-50/50 transition-all"
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Upload size={32} className="text-primary-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            拖拽文件到这里，或点击选择文件
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            支持 PDF、Word (doc/docx) 格式文件
          </p>
          <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <File size={14} className="text-red-400" />
              PDF
            </span>
            <span className="flex items-center gap-1">
              <File size={14} className="text-blue-400" />
              DOC / DOCX
            </span>
          </div>
        </div>
        <input
          id="file-input"
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="lg:col-span-2">
          {activeTab === 'company' ? renderDocuments(companyDocuments) : renderDocuments(regulatoryDocuments)}
        </div>
      </div>

      {showDocumentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">
                {isEditing ? '编辑文档' : '添加文档'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">文档名称 <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="请输入文档名称"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">文档分类 <span className="text-red-500">*</span></label>
                <select
                  value={formData.category_id}
                  onChange={(e) => setFormData((prev) => ({ ...prev, category_id: e.target.value }))}
                  className="input-field"
                  required
                >
                  <option value="">请选择文档分类</option>
                  {(formData.type === 'company_manual' ? companyCategories : regulatoryCategories).map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">文档类型</label>
                  <select
                    value={formData.type}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, type: e.target.value as DocumentType, category_id: '' }));
                    }}
                    className="input-field"
                  >
                    <option value="company_manual">公司手册</option>
                    <option value="regulatory_rule">局方规章</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">版本号</label>
                  <input
                    type="text"
                    value={formData.version}
                    onChange={(e) => setFormData((prev) => ({ ...prev, version: e.target.value }))}
                    placeholder="如：V1.0"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">描述</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="请输入文档描述（可选）..."
                  rows={3}
                  className="input-field resize-none"
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="btn-secondary"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  {isEditing ? '保存修改' : '添加文档'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">
                {isEditing ? '编辑分类' : '添加分类'}
              </h2>
              <button
                onClick={handleCloseCategoryModal}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCategorySubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">分类名称 <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={categoryFormData.name}
                  onChange={(e) => setCategoryFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="请输入分类名称"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">分类类型 <span className="text-red-500">*</span></label>
                <select
                  value={categoryFormData.type}
                  onChange={(e) => setCategoryFormData((prev) => ({ ...prev, type: e.target.value as DocumentType }))}
                  className="input-field"
                  required
                >
                  <option value="company_manual">公司手册分类</option>
                  <option value="regulatory_rule">局方规章分类</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseCategoryModal}
                  className="btn-secondary"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  {isEditing ? '保存修改' : '添加分类'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-3xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">
                {isParsing ? '正在解析文件...' : '文件解析结果'}
              </h2>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setParseResult(null);
                  setSelectedClauses([]);
                }}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {isParsing ? (
              <div className="p-12 text-center">
                <Loader2 size={48} className="mx-auto text-primary-500 animate-spin mb-4" />
                <p className="text-gray-600">正在分析文件内容...</p>
                <div className="mt-6 w-full max-w-md mx-auto">
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">{uploadProgress}%</p>
                </div>
              </div>
            ) : uploadError ? (
              <div className="p-12 text-center">
                <AlertCircle size={48} className="mx-auto text-red-500 mb-4" />
                <p className="text-red-600 mb-4">{uploadError}</p>
                <button
                  onClick={() => {
                    setShowUploadModal(false);
                    setUploadError(null);
                  }}
                  className="btn-secondary"
                >
                  关闭
                </button>
              </div>
            ) : parseResult ? (
              <div className="p-6 overflow-y-auto max-h-[70vh]">
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">文档名称</label>
                  <input
                    type="text"
                    value={formData.name || parseResult.documentName}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    className="input-field w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">文档分类 <span className="text-red-500">*</span></label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData((prev) => ({ ...prev, category_id: e.target.value }))}
                    className="input-field w-full"
                    required
                  >
                    <option value="">请选择文档分类</option>
                    {(activeTab === 'company' ? companyCategories : regulatoryCategories).map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">文档类型</label>
                    <select
                      value={activeTab === 'company' ? 'company_manual' : 'regulatory_rule'}
                      className="input-field"
                      disabled
                    >
                      <option value="company_manual">公司手册</option>
                      <option value="regulatory_rule">局方规章</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">版本号</label>
                    <input
                      type="text"
                      value={formData.version || 'V1.0'}
                      onChange={(e) => setFormData((prev) => ({ ...prev, version: e.target.value }))}
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-gray-700">
                      识别到的条款 ({selectedClauses.filter(Boolean).length}/{parseResult.clauses.length})
                    </label>
                    <button
                      onClick={toggleAllClauses}
                      className="text-sm text-primary-600 hover:text-primary-700"
                    >
                      {selectedClauses.every((s) => s) ? '取消全选' : '全选'}
                    </button>
                  </div>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {parseResult.clauses.map((clause, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg border ${
                          selectedClauses[index]
                            ? 'border-primary-200 bg-primary-50/50'
                            : 'border-gray-200 bg-gray-50'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={selectedClauses[index]}
                            onChange={() => toggleClauseSelection(index)}
                            className="mt-1 w-4 h-4 text-primary-600 rounded"
                          />
                          <div className="flex-1 min-w-0">
                            {clause.chapter && (
                              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded mr-2">
                                {clause.chapter}
                              </span>
                            )}
                            {clause.clause_number && (
                              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded mr-2">
                                {clause.clause_number}
                              </span>
                            )}
                            <h4 className="font-medium text-gray-800 text-sm">{clause.title || '无标题'}</h4>
                            {clause.content && (
                              <p className="text-xs text-gray-500 mt-1 line-clamp-2">{clause.content}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => {
                      setShowUploadModal(false);
                      setParseResult(null);
                      setSelectedClauses([]);
                    }}
                    className="btn-secondary"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleImport}
                    className="btn-primary"
                    disabled={selectedClauses.filter(Boolean).length === 0 || !formData.category_id}
                  >
                    <CheckCircle2 size={18} className="mr-2" />
                    导入 {selectedClauses.filter(Boolean).length} 条条款
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </Layout>
  );
};

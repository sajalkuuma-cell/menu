import { Category, Source, Regulation, RegulationHistory, Document, Clause, ClauseBinding } from '../types';

export const mockCategories: Category[] = [
  { id: 'cat-1', name: '安全管理', parent_id: null, created_at: '2024-01-01T00:00:00Z' },
  { id: 'cat-2', name: '人事管理', parent_id: null, created_at: '2024-01-01T00:00:00Z' },
  { id: 'cat-3', name: '财务管理', parent_id: null, created_at: '2024-01-01T00:00:00Z' },
  { id: 'cat-4', name: '设备管理', parent_id: null, created_at: '2024-01-01T00:00:00Z' },
];

export const mockSources: Source[] = [
  {
    id: 'src-1',
    name: '企业安全生产管理制度',
    type: '内部制度',
    version: 'V2.0',
    description: '企业安全生产相关规章制度',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: 'src-2',
    name: '员工手册',
    type: '内部制度',
    version: 'V1.5',
    description: '公司员工行为规范手册',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: 'src-3',
    name: '中华人民共和国安全生产法',
    type: '法律法规',
    version: '2021修订版',
    description: '国家安全生产相关法律',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
];

export const mockRegulations: Regulation[] = [
  {
    id: 'reg-1',
    title: '员工安全培训制度',
    content: '第一条 公司所有员工必须参加年度安全培训，培训内容包括但不限于：安全生产法律法规、操作规程、应急处置等。\n\n第二条 新入职员工必须参加岗前安全培训，培训时间不少于8小时，考核合格后方可上岗。\n\n第三条 安全培训记录应妥善保存，保存期限不少于3年。',
    category_id: 'cat-1',
    source_id: 'src-1',
    chapter: '第二章',
    clause_number: '第5条',
    remarks: '',
    created_at: '2024-01-15T00:00:00Z',
    updated_at: '2024-03-20T00:00:00Z',
    created_by: null,
    updated_by: null,
  },
  {
    id: 'reg-2',
    title: '考勤管理制度',
    content: '第一条 员工应按时上下班，不得无故迟到早退。\n\n第二条 迟到或早退30分钟以内者，扣发当日工资的10%；超过30分钟者，按旷工半天处理。\n\n第三条 员工请假需提前申请，经批准后方可离岗。',
    category_id: 'cat-2',
    source_id: 'src-2',
    chapter: '第三章',
    clause_number: '第12条',
    remarks: '适用于全体正式员工',
    created_at: '2024-02-01T00:00:00Z',
    updated_at: '2024-02-15T00:00:00Z',
    created_by: null,
    updated_by: null,
  },
  {
    id: 'reg-3',
    title: '安全生产责任制',
    content: '第一条 企业主要负责人对本单位安全生产工作全面负责。\n\n第二条 安全生产管理人员应当履行下列职责：\n（一）组织或者参与拟订本单位安全生产规章制度、操作规程和生产安全事故应急救援预案；\n（二）组织或者参与本单位安全生产教育和培训，如实记录安全生产教育和培训情况；\n（三）督促落实本单位重大危险源的安全管理措施；\n（四）组织或者参与本单位应急救援演练；\n（五）检查本单位的安全生产状况，及时排查生产安全事故隐患，提出改进安全生产管理的建议；\n（六）制止和纠正违章指挥、强令冒险作业、违反操作规程的行为；\n（七）督促落实本单位安全生产整改措施。',
    category_id: 'cat-1',
    source_id: 'src-3',
    chapter: '第二章',
    clause_number: '第5-6条',
    remarks: '',
    created_at: '2024-01-10T00:00:00Z',
    updated_at: '2024-01-10T00:00:00Z',
    created_by: null,
    updated_by: null,
  },
];

export const mockRegulationHistory: RegulationHistory[] = [
  {
    id: 'hist-1',
    regulation_id: 'reg-1',
    old_content: '第一条 公司所有员工必须参加年度安全培训。',
    new_content: '第一条 公司所有员工必须参加年度安全培训，培训内容包括但不限于：安全生产法律法规、操作规程、应急处置等。',
    change_description: '补充培训内容描述',
    created_at: '2024-03-20T00:00:00Z',
    created_by: null,
  },
];

export const mockDocuments: Document[] = [];

export const mockClauses: Clause[] = [];

export const mockClauseBindings: ClauseBinding[] = [];

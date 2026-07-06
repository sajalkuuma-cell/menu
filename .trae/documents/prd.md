## 1. Product Overview
手册数据库系统是一个用于管理和标注手册规定出处的工具，帮助用户高效查阅和维护各类规章制度。
- 核心目的：将手册中的每条规定与其出处（来源文档、章节、条款号）关联，便于快速溯源和修改
- 目标用户：企业合规人员、文档管理员、政策制定者
- 市场价值：提升合规管理效率，减少查找出处的时间成本，确保规定可追溯性

## 2. Core Features

### 2.1 User Roles
| Role | Registration Method | Core Permissions |
|------|---------------------|------------------|
| Admin | Email registration | Full CRUD operations, manage categories and sources |
| User | Email registration | Browse, search, view details |

### 2.2 Feature Module
1. **Dashboard**: 统计概览、最近更新、快速搜索
2. **规定列表**: 按类别/来源筛选、关键词搜索、分页浏览
3. **规定详情**: 查看规定内容、出处信息、修改历史
4. **新增/编辑**: 创建新规定、关联出处、保存修改
5. **出处管理**: 管理来源文档信息

### 2.3 Page Details
| Page Name | Module Name | Feature description |
|-----------|-------------|---------------------|
| Dashboard | Statistics | 显示规定总数、来源数量、类别分布、最近更新 |
| Dashboard | Quick Search | 全局搜索框，实时匹配结果 |
| Regulation List | Filter | 按类别、来源、关键词筛选 |
| Regulation List | Table | 表格展示规定标题、类别、来源、更新时间 |
| Regulation Detail | Content | 规定全文内容展示 |
| Regulation Detail | Source | 出处信息：来源文档、章节、条款号 |
| Regulation Detail | History | 修改历史记录 |
| Regulation Form | Create/Edit | 表单录入规定内容和出处信息 |
| Source Management | CRUD | 管理来源文档（新增、编辑、删除） |

## 3. Core Process
用户登录系统 → 在Dashboard查看概览 → 在规定列表中搜索/筛选 → 点击查看详情 → 如需修改则进入编辑页面 → 保存修改 → 系统记录修改历史

```mermaid
flowchart LR
    A[用户登录] --> B[Dashboard概览]
    B --> C{选择操作}
    C -->|搜索规定| D[规定列表]
    C -->|管理来源| E[来源管理]
    D --> F[查看详情]
    F --> G{需要修改?}
    G -->|是| H[编辑规定]
    G -->|否| D
    H --> I[保存修改]
    I --> J[记录修改历史]
    J --> F
```

## 4. User Interface Design

### 4.1 Design Style
- Primary color: #2563eb (蓝色系，传达专业、信任)
- Secondary color: #64748b (中性灰，用于辅助元素)
- Button style: 圆角矩形，hover状态有轻微阴影和颜色加深
- Font: Inter (现代简洁的无衬线字体)
- Layout: 左侧侧边栏导航 + 右侧主内容区，卡片式布局
- Icon style: lucide-react 图标库，简洁线性风格

### 4.2 Page Design Overview
| Page Name | Module Name | UI Elements |
|-----------|-------------|-------------|
| Dashboard | Header | Logo、搜索框、用户头像 |
| Dashboard | Sidebar | 导航菜单（Dashboard、规定列表、来源管理） |
| Dashboard | Stats Cards | 4个统计卡片：规定总数、来源数、类别数、本月更新 |
| Dashboard | Recent | 最近更新的规定列表（标题、时间、来源） |
| Regulation List | Filter Bar | 类别下拉、来源下拉、搜索输入框 |
| Regulation List | Table | 可排序表格，每行包含：序号、标题、类别、来源、条款号、更新时间、操作按钮 |
| Regulation Detail | Card | 白色卡片，包含标题、内容、出处信息区、修改历史区 |
| Regulation Form | Form | 表单字段：标题、类别、来源、章节、条款号、正文内容、备注 |
| Source Management | Table | 来源文档列表：名称、类型、版本、创建时间、操作按钮 |

### 4.3 Responsiveness
- Desktop-first design (≥1280px)
- Tablet adaptation (768px-1279px): 侧边栏折叠为图标，表格横向滚动
- Mobile adaptation (<768px): 侧边栏转为底部导航，表格转为卡片列表

### 4.4 3D Scene Guidance
不适用
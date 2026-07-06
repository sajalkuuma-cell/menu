## 1. Architecture Design
```mermaid
flowchart TB
    subgraph Frontend
        A[React Components] --> B[Zustand Store]
        B --> C[Supabase Client SDK]
    end
    subgraph Data Layer
        C --> D[Supabase Auth]
        C --> E[Supabase Database]
    end
```

## 2. Technology Description
- Frontend: React@18 + TypeScript + tailwindcss@3 + vite@6
- State Management: Zustand
- Icons: lucide-react
- Backend: Supabase (Authentication + Database)
- Database: Supabase PostgreSQL

## 3. Route Definitions
| Route | Purpose |
|-------|---------|
| / | Dashboard 首页 |
| /regulations | 规定列表页 |
| /regulations/:id | 规定详情页 |
| /regulations/new | 新增规定页 |
| /regulations/:id/edit | 编辑规定页 |
| /sources | 来源管理页 |
| /login | 登录页 |

## 4. API Definitions
使用 Supabase Client SDK 进行数据操作，无需自建后端API。

## 5. Server Architecture Diagram
```mermaid
flowchart LR
    A[React Frontend] --> B[Supabase Auth]
    A --> C[Supabase Database]
```

## 6. Data Model

### 6.1 Data Model Definition
```mermaid
erDiagram
    REGULATIONS ||--o{ REGULATION_HISTORY : has
    SOURCES ||--o{ REGULATIONS : contains

    REGULATIONS {
        uuid id PK "主键"
        varchar title "规定标题"
        text content "规定正文"
        uuid category_id "类别ID"
        uuid source_id "来源ID"
        varchar chapter "章节"
        varchar clause_number "条款号"
        text remarks "备注"
        timestamp created_at "创建时间"
        timestamp updated_at "更新时间"
        uuid created_by "创建人"
        uuid updated_by "更新人"
    }

    REGULATION_HISTORY {
        uuid id PK "主键"
        uuid regulation_id FK "规定ID"
        text old_content "修改前内容"
        text new_content "修改后内容"
        text change_description "修改说明"
        timestamp created_at "修改时间"
        uuid created_by "修改人"
    }

    SOURCES {
        uuid id PK "主键"
        varchar name "来源名称"
        varchar type "来源类型"
        varchar version "版本号"
        text description "描述"
        timestamp created_at "创建时间"
        timestamp updated_at "更新时间"
    }

    CATEGORIES {
        uuid id PK "主键"
        varchar name "类别名称"
        varchar parent_id "父类别ID"
        timestamp created_at "创建时间"
    }
```

### 6.2 Data Definition Language

```sql
-- 创建类别表
CREATE TABLE categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    parent_id UUID REFERENCES categories(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建来源表
CREATE TABLE sources (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    type VARCHAR(50),
    version VARCHAR(50),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建规定表
CREATE TABLE regulations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    category_id UUID REFERENCES categories(id),
    source_id UUID REFERENCES sources(id),
    chapter VARCHAR(100),
    clause_number VARCHAR(50),
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID
);

-- 创建修改历史表
CREATE TABLE regulation_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    regulation_id UUID REFERENCES regulations(id) ON DELETE CASCADE,
    old_content TEXT,
    new_content TEXT,
    change_description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID
);

-- 创建索引
CREATE INDEX idx_regulations_category ON regulations(category_id);
CREATE INDEX idx_regulations_source ON regulations(source_id);
CREATE INDEX idx_regulations_title ON regulations(title);
CREATE INDEX idx_regulation_history_regulation ON regulation_history(regulation_id);

-- 初始数据
INSERT INTO categories (name) VALUES ('安全管理');
INSERT INTO categories (name) VALUES ('人事管理');
INSERT INTO categories (name) VALUES ('财务管理');
INSERT INTO categories (name) VALUES ('设备管理');

INSERT INTO sources (name, type, version, description) VALUES ('企业安全生产管理制度', '内部制度', 'V2.0', '企业安全生产相关规章制度');
INSERT INTO sources (name, type, version, description) VALUES ('员工手册', '内部制度', 'V1.5', '公司员工行为规范手册');
INSERT INTO sources (name, type, version, description) VALUES ('中华人民共和国安全生产法', '法律法规', '2021修订版', '国家安全生产相关法律');
```

### 6.3 RLS Policies

```sql
-- 启用RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE regulations ENABLE ROW LEVEL SECURITY;
ALTER TABLE regulation_history ENABLE ROW LEVEL SECURITY;

-- Categories表策略
CREATE POLICY "Allow anonymous read access to categories" ON categories
    FOR SELECT TO anon USING (true);
CREATE POLICY "Allow authenticated full access to categories" ON categories
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Sources表策略
CREATE POLICY "Allow anonymous read access to sources" ON sources
    FOR SELECT TO anon USING (true);
CREATE POLICY "Allow authenticated full access to sources" ON sources
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Regulations表策略
CREATE POLICY "Allow anonymous read access to regulations" ON regulations
    FOR SELECT TO anon USING (true);
CREATE POLICY "Allow authenticated full access to regulations" ON regulations
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Regulation History表策略
CREATE POLICY "Allow anonymous read access to regulation history" ON regulation_history
    FOR SELECT TO anon USING (true);
CREATE POLICY "Allow authenticated full access to regulation history" ON regulation_history
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 授权
GRANT SELECT ON categories TO anon;
GRANT SELECT ON sources TO anon;
GRANT SELECT ON regulations TO anon;
GRANT SELECT ON regulation_history TO anon;

GRANT ALL PRIVILEGES ON categories TO authenticated;
GRANT ALL PRIVILEGES ON sources TO authenticated;
GRANT ALL PRIVILEGES ON regulations TO authenticated;
GRANT ALL PRIVILEGES ON regulation_history TO authenticated;
```
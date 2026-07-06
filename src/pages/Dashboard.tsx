import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useData } from '../hooks/useData';
import { useStore } from '../store/useStore';
import { FileText, BookOpen, FolderOpen, TrendingUp, ArrowRight, Clock, FileSearch } from 'lucide-react';
import { mockCategories, mockSources, mockRegulations } from '../lib/mockData';

export const Dashboard = () => {
  const [stats, setStats] = useState({
    regulations: 0,
    sources: 0,
    categories: 0,
    recentUpdates: 0,
  });
  const [recentRegulations, setRecentRegulations] = useState<any[]>([]);

  const navigate = useNavigate();
  const { fetchRegulations, fetchSources, fetchCategories } = useData();
  const { categories, sources, regulations } = useStore();

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([fetchRegulations(), fetchSources(), fetchCategories()]);
    };
    loadData();
  }, [fetchRegulations, fetchSources, fetchCategories]);

  useEffect(() => {
    const today = new Date();
    const thisMonth = today.getMonth();
    const thisYear = today.getFullYear();

    const regulationsWithDetails = mockRegulations.map(reg => ({
      ...reg,
      category: mockCategories.find(c => c.id === reg.category_id),
      source: mockSources.find(s => s.id === reg.source_id),
    }));

    const recentThisMonth = regulationsWithDetails.filter((r: any) => {
      const updatedAt = new Date(r.updated_at);
      return updatedAt.getMonth() === thisMonth && updatedAt.getFullYear() === thisYear;
    });

    setStats({
      regulations: regulationsWithDetails.length,
      sources: mockSources.length,
      categories: mockCategories.length,
      recentUpdates: recentThisMonth.length,
    });

    setRecentRegulations(regulationsWithDetails.slice(0, 5));
  }, []);

  const statCards = [
    {
      label: '规定总数',
      value: stats.regulations,
      icon: FileText,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      label: '来源数量',
      value: stats.sources,
      icon: BookOpen,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
    },
    {
      label: '类别数量',
      value: stats.categories,
      icon: FolderOpen,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
    },
    {
      label: '本月更新',
      value: stats.recentUpdates,
      icon: TrendingUp,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600',
    },
  ];

  const getSourceName = (sourceId: string) => {
    return mockSources.find((s) => s.id === sourceId)?.name || '未知来源';
  };

  const getCategoryName = (categoryId: string) => {
    return mockCategories.find((c) => c.id === categoryId)?.name || '未知类别';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Layout title="Dashboard">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 font-medium">{card.label}</p>
                  <p className="text-3xl font-bold text-gray-800 mt-1">{card.value}</p>
                </div>
                <div className={`w-12 h-12 ${card.bgColor} rounded-xl flex items-center justify-center`}>
                  <Icon size={24} className={card.textColor} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-800">最近更新</h3>
            <button
              onClick={() => navigate('/regulations')}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              查看全部 <ArrowRight size={14} />
            </button>
          </div>
          <ul className="space-y-4">
            {recentRegulations.length > 0 ? (
              recentRegulations.map((reg) => (
                <li
                  key={reg.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                  onClick={() => navigate(`/regulations/${reg.id}`)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
                      <FileSearch size={18} className="text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800 text-sm">{reg.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {getCategoryName(reg.category_id)} - {getSourceName(reg.source_id)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-gray-400">
                    <Clock size={14} />
                    <span className="text-xs">{formatDate(reg.updated_at)}</span>
                  </div>
                </li>
              ))
            ) : (
              <div className="text-center py-8 text-gray-400">
                <FileText size={40} className="mx-auto mb-2 opacity-50" />
                <p>暂无数据</p>
              </div>
            )}
          </ul>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-800">来源分布</h3>
            <button
              onClick={() => navigate('/sources')}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              管理来源 <ArrowRight size={14} />
            </button>
          </div>
          <div className="space-y-4">
            {mockSources.length > 0 ? (
              mockSources.map((source, index) => (
                <div key={source.id} className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-medium ${
                    index === 0 ? 'bg-blue-500' :
                    index === 1 ? 'bg-green-500' :
                    index === 2 ? 'bg-purple-500' : 'bg-gray-500'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-800 text-sm">{source.name}</p>
                    <p className="text-xs text-gray-500">{source.type} - {source.version}</p>
                  </div>
                  <span className="text-xs text-gray-400">
                    {recentRegulations.filter((r: any) => r.source_id === source.id).length} 条规定
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-400">
                <BookOpen size={40} className="mx-auto mb-2 opacity-50" />
                <p>暂无来源数据</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 bg-gradient-to-r from-primary-600 to-blue-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">开始使用手册数据库</h3>
            <p className="text-primary-100 text-sm mt-1">管理您的手册规定，标注出处，便于查阅和修改</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/regulations/new')}
              className="px-5 py-2.5 bg-white text-primary-600 font-medium rounded-lg hover:bg-gray-100 transition-colors"
            >
              添加规定
            </button>
            <button
              onClick={() => navigate('/sources')}
              className="px-5 py-2.5 bg-white/20 text-white font-medium rounded-lg hover:bg-white/30 transition-colors"
            >
              管理来源
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

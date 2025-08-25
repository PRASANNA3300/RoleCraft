import React, { useState } from 'react';
import { BarChart3, TrendingUp, Users, Eye, Clock, Calendar, Filter } from 'lucide-react';
import { Button } from './ui/Button';
import { useSections } from '../hooks/useSections';

interface SectionAnalyticsProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SectionUsageData {
  sectionId: number;
  sectionName: string;
  icon: string;
  route: string;
  totalViews: number;
  uniqueUsers: number;
  avgTimeSpent: number; // in minutes
  lastAccessed: string;
  popularityScore: number;
  weeklyViews: number[];
}

// Mock analytics data - in real app this would come from API
const generateMockAnalytics = (sections: any[]): SectionUsageData[] => {
  return sections.map((section, index) => ({
    sectionId: section.id,
    sectionName: section.name,
    icon: section.icon,
    route: section.route,
    totalViews: Math.floor(Math.random() * 1000) + 50,
    uniqueUsers: Math.floor(Math.random() * 100) + 10,
    avgTimeSpent: Math.floor(Math.random() * 15) + 2,
    lastAccessed: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    popularityScore: Math.floor(Math.random() * 100),
    weeklyViews: Array.from({ length: 7 }, () => Math.floor(Math.random() * 50)),
  }));
};

export function SectionAnalytics({ isOpen, onClose }: SectionAnalyticsProps) {
  const { data: sections = [] } = useSections();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [sortBy, setSortBy] = useState<'views' | 'users' | 'time' | 'popularity'>('views');

  const analyticsData = generateMockAnalytics(sections);

  const sortedData = [...analyticsData].sort((a, b) => {
    switch (sortBy) {
      case 'views':
        return b.totalViews - a.totalViews;
      case 'users':
        return b.uniqueUsers - a.uniqueUsers;
      case 'time':
        return b.avgTimeSpent - a.avgTimeSpent;
      case 'popularity':
        return b.popularityScore - a.popularityScore;
      default:
        return 0;
    }
  });

  const totalViews = analyticsData.reduce((sum, data) => sum + data.totalViews, 0);
  const totalUsers = Math.max(...analyticsData.map(data => data.uniqueUsers));
  const avgTimeSpent = analyticsData.reduce((sum, data) => sum + data.avgTimeSpent, 0) / analyticsData.length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white bg-opacity-20 rounded-lg">
                <BarChart3 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Section Analytics</h2>
                <p className="text-green-100">Track usage and performance of your dynamic sections</p>
              </div>
            </div>
            <Button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 p-2"
            >
              ×
            </Button>
          </div>
        </div>

        {/* Controls */}
        <div className="border-b border-gray-200 p-4 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-gray-500" />
                <select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value as any)}
                  className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                </select>
              </div>
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="views">Sort by Views</option>
                  <option value="users">Sort by Users</option>
                  <option value="time">Sort by Time Spent</option>
                  <option value="popularity">Sort by Popularity</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="p-6 border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Total Views</p>
                  <p className="text-2xl font-bold text-blue-900">{totalViews.toLocaleString()}</p>
                </div>
                <Eye className="h-8 w-8 text-blue-500" />
              </div>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">Active Users</p>
                  <p className="text-2xl font-bold text-green-900">{totalUsers}</p>
                </div>
                <Users className="h-8 w-8 text-green-500" />
              </div>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 font-medium">Avg. Time</p>
                  <p className="text-2xl font-bold text-purple-900">{avgTimeSpent.toFixed(1)}m</p>
                </div>
                <Clock className="h-8 w-8 text-purple-500" />
              </div>
            </div>
            <div className="bg-orange-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-orange-600 font-medium">Active Sections</p>
                  <p className="text-2xl font-bold text-orange-900">{sections.filter((s: any) => s.isActive).length}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-orange-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Section Usage Table */}
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Section Performance</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Section
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Views
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Unique Users
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg. Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Accessed
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Popularity
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedData.map((data) => (
                  <tr key={data.sectionId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg mr-3">
                          <span className="text-lg">{data.icon}</span>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{data.sectionName}</div>
                          <div className="text-sm text-gray-500">{data.route}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {data.totalViews.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {data.uniqueUsers}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {data.avgTimeSpent.toFixed(1)}m
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(data.lastAccessed).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${data.popularityScore}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600">{data.popularityScore}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {sortedData.length === 0 && (
            <div className="text-center py-12">
              <BarChart3 className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No analytics data</h3>
              <p className="text-gray-500">Create some sections to start tracking analytics.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <div className="flex justify-between items-center text-sm text-gray-600">
            <div>
              Data refreshed every 15 minutes • Last updated: {new Date().toLocaleTimeString()}
            </div>
            <Button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white hover:bg-gray-700"
            >
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

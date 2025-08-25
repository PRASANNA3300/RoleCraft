import React, { useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { FileText, Settings, AlertCircle, Plus, Edit, Trash2, Search, Filter } from 'lucide-react';
import { useActiveSections } from '../hooks/useSections';
import { Button } from './ui/Button';
import { SECTION_TEMPLATES } from '../types/sectionTemplate';

export function DynamicSectionView() {
  const location = useLocation();
  const { data: sections = [], isLoading, error } = useActiveSections();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Find the section that matches the current route
  const currentSection = sections.find((section: any) => section.route === location.pathname);

  // Find the template that matches this section (if any)
  const sectionTemplate = currentSection ? SECTION_TEMPLATES.find(
    template => template.name === currentSection.name ||
                template.suggestedRoute === currentSection.route
  ) : null;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 text-red-500" />
          <span className="text-red-700">Failed to load section data</span>
        </div>
      </div>
    );
  }

  if (!currentSection) {
    return (
      <div className="text-center py-12">
        <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Section Not Found</h3>
        <p className="text-gray-500">The requested section could not be found or you don't have permission to access it.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-lg">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-white bg-opacity-20 rounded-xl">
            <span className="text-3xl">{currentSection.icon || '📄'}</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold mb-2">{currentSection.name}</h1>
            <p className="text-blue-100">
              {currentSection.description || 'Welcome to this dynamic section'}
            </p>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200">
        {/* Section Header with Actions */}
        <div className="border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                {currentSection.name} Management
              </h2>
              <p className="text-gray-600">
                {currentSection.description ||
                 `Manage your ${currentSection.name.toLowerCase()} data and operations`}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                onClick={() => setShowAddForm(true)}
                className="bg-blue-600 text-white hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add New
              </Button>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="border-b border-gray-200 p-4 bg-gray-50">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder={`Search ${currentSection.name.toLowerCase()}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <Button className="bg-gray-100 text-gray-700 hover:bg-gray-200">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="p-6">
          {sectionTemplate && sectionTemplate.defaultFields ? (
            // Template-based section with defined fields
            <div className="space-y-6">
              {/* Data Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {sectionTemplate.defaultFields.slice(0, 4).map((field) => (
                        <th
                          key={field.id}
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          {field.name}
                        </th>
                      ))}
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {/* Empty state */}
                    <tr>
                      <td colSpan={sectionTemplate.defaultFields.slice(0, 4).length + 1} className="px-6 py-12 text-center">
                        <div className="text-gray-400">
                          <FileText className="h-12 w-12 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No data yet</h3>
                          <p className="text-gray-500 mb-4">
                            Start by adding your first {currentSection.name.toLowerCase()} entry.
                          </p>
                          <Button
                            onClick={() => setShowAddForm(true)}
                            className="bg-blue-600 text-white hover:bg-blue-700"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add First Entry
                          </Button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            // Generic section without specific template
            <div className="text-center py-12">
              <div className="p-4 bg-blue-50 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                <span className="text-4xl">{currentSection.icon || '📄'}</span>
              </div>

              <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                {currentSection.name} Section
              </h3>

              <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
                This is a custom section. You can configure its content and functionality based on your specific needs.
              </p>

              <div className="mt-8 p-4 bg-blue-50 rounded-lg max-w-2xl mx-auto">
                <div className="flex items-start space-x-3">
                  <Settings className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div className="text-left">
                    <h4 className="text-sm font-medium text-blue-900 mb-1">Customization Available</h4>
                    <p className="text-sm text-blue-700">
                      This section can be customized with specific content, forms, tables, or any other components
                      based on your business requirements. Contact your administrator to configure this section.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Additional Content Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Quick Actions</h3>
          <p className="text-gray-600 text-sm mb-4">
            Common actions for this section would appear here.
          </p>
          <div className="space-y-2">
            <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded">
              Action 1
            </button>
            <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded">
              Action 2
            </button>
            <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded">
              Action 3
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Recent Activity</h3>
          <p className="text-gray-600 text-sm mb-4">
            Recent activities related to this section would be displayed here.
          </p>
          <div className="text-center text-gray-400 py-8">
            <FileText className="h-8 w-8 mx-auto mb-2" />
            <p className="text-sm">No recent activity</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Statistics</h3>
          <p className="text-gray-600 text-sm mb-4">
            Key metrics and statistics for this section.
          </p>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total Items</span>
              <span className="text-lg font-semibold text-gray-900">0</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Active</span>
              <span className="text-lg font-semibold text-green-600">0</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Pending</span>
              <span className="text-lg font-semibold text-yellow-600">0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

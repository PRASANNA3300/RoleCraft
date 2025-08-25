import React, { useState } from 'react';
import { ChevronRight, Search, Sparkles } from 'lucide-react';
import { SectionTemplate, SECTION_TEMPLATES, TEMPLATE_CATEGORIES } from '../types/sectionTemplate';
import { Button } from './ui/Button';

interface SectionTemplateSelectorProps {
  onSelectTemplate: (template: SectionTemplate | null) => void;
  onClose: () => void;
}

export function SectionTemplateSelector({ onSelectTemplate, onClose }: SectionTemplateSelectorProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('business');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTemplates = SECTION_TEMPLATES.filter(template => {
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSelectTemplate = (template: SectionTemplate) => {
    onSelectTemplate(template);
  };

  const handleCreateCustom = () => {
    onSelectTemplate(null); // null indicates custom section
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Choose Section Template</h2>
              <p className="text-purple-100">Select a pre-configured template or create a custom section</p>
            </div>
            <Button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 p-2"
            >
              ×
            </Button>
          </div>
        </div>

        <div className="flex h-[600px]">
          {/* Sidebar - Categories */}
          <div className="w-64 bg-gray-50 border-r border-gray-200 p-4">
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="space-y-1">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                  selectedCategory === 'all' 
                    ? 'bg-blue-100 text-blue-700 font-medium' 
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                All Templates
              </button>
              {TEMPLATE_CATEGORIES.map(category => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                    selectedCategory === category.id 
                      ? 'bg-blue-100 text-blue-700 font-medium' 
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div>
                    <div className="font-medium">{category.name}</div>
                    <div className="text-xs text-gray-500 mt-1">{category.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Main Content - Templates */}
          <div className="flex-1 p-6 overflow-y-auto">
            {selectedCategory && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {TEMPLATE_CATEGORIES.find(c => c.id === selectedCategory)?.name || 'All Templates'}
                </h3>
                <p className="text-gray-600 text-sm">
                  {TEMPLATE_CATEGORIES.find(c => c.id === selectedCategory)?.description || 'Browse all available templates'}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Custom Section Option */}
              {(selectedCategory === 'all' || selectedCategory === 'custom') && (
                <div
                  onClick={handleCreateCustom}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-400 hover:bg-blue-50 cursor-pointer transition-all group"
                >
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="p-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg">
                      <Sparkles className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 group-hover:text-blue-700">
                        Create Custom Section
                      </h4>
                      <p className="text-sm text-gray-500">Start from scratch</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Build a completely custom section with your own fields, layout, and functionality.
                  </p>
                  <div className="flex items-center text-blue-600 text-sm font-medium">
                    <span>Get Started</span>
                    <ChevronRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              )}

              {/* Template Cards */}
              {filteredTemplates.map(template => (
                <div
                  key={template.id}
                  onClick={() => handleSelectTemplate(template)}
                  className="border border-gray-200 rounded-lg p-6 hover:border-blue-300 hover:shadow-md cursor-pointer transition-all group"
                >
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <span className="text-2xl">{template.icon}</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 group-hover:text-blue-700">
                        {template.name}
                      </h4>
                      <p className="text-sm text-gray-500">{template.suggestedRoute}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    {template.description}
                  </p>
                  {template.defaultFields && (
                    <div className="mb-4">
                      <p className="text-xs text-gray-500 mb-2">Includes {template.defaultFields.length} default fields:</p>
                      <div className="flex flex-wrap gap-1">
                        {template.defaultFields.slice(0, 3).map(field => (
                          <span key={field.id} className="px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded">
                            {field.name}
                          </span>
                        ))}
                        {template.defaultFields.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded">
                            +{template.defaultFields.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="flex items-center text-blue-600 text-sm font-medium">
                    <span>Use Template</span>
                    <ChevronRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ))}
            </div>

            {filteredTemplates.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <Search className="h-12 w-12 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
                <p className="text-gray-500">Try adjusting your search or browse different categories.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

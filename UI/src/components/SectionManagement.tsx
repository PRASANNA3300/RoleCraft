import { useState } from 'react';
import {
  Plus, Edit, Trash2, Settings, Eye, EyeOff, BarChart3,
  TrendingUp, Activity, Zap, Star, Shield
} from 'lucide-react';
import { Button } from './ui/Button';
import { useSections, useDeleteSection } from '../hooks/useSections';
import { Section } from '../types/section';
import { SectionModal } from './SectionModal';

export function SectionManagement() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<Section | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const { data: sections = [], isLoading, error } = useSections();
  const deleteSection = useDeleteSection();

  const handleEdit = (section: Section) => {
    setEditingSection(section);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteSection.mutateAsync(id);
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Failed to delete section:', error);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSection(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-600">Failed to load sections. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="space-y-8 p-6">
        {/* Enhanced Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 rounded-3xl p-8 text-white shadow-2xl">
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-white/20 to-transparent rounded-full -translate-y-32 translate-x-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-white/10 to-transparent rounded-full translate-y-24 -translate-x-24"></div>

          <div className="relative z-10 flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-white/20 backdrop-blur-sm rounded-2xl">
                <Settings className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                  Section Management
                </h1>
                <p className="text-violet-100 text-lg">Create and manage dynamic sections for your application</p>
                <div className="flex items-center space-x-4 mt-3">
                  <div className="flex items-center space-x-2 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1">
                    <BarChart3 className="h-4 w-4" />
                    <span className="text-sm font-medium">{sections.length} Sections</span>
                  </div>
                  <div className="flex items-center space-x-2 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1">
                    <Activity className="h-4 w-4" />
                    <span className="text-sm font-medium">Live Management</span>
                  </div>
                </div>
              </div>
            </div>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:from-emerald-600 hover:to-teal-700 font-semibold px-8 py-4 rounded-2xl shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl border-0 backdrop-blur-sm"
            >
              <Plus className="h-5 w-5 mr-2" />
              Create Dynamic Section
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Sections</p>
                <p className="text-3xl font-bold">{sections.length}</p>
              </div>
              <div className="p-3 bg-white/20 rounded-xl">
                <Settings className="h-6 w-6" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm font-medium">Active Sections</p>
                <p className="text-3xl font-bold">{sections.filter(s => s.isActive).length}</p>
              </div>
              <div className="p-3 bg-white/20 rounded-xl">
                <TrendingUp className="h-6 w-6" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">System Health</p>
                <p className="text-3xl font-bold">100%</p>
              </div>
              <div className="p-3 bg-white/20 rounded-xl">
                <Activity className="h-6 w-6" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">Performance</p>
                <p className="text-3xl font-bold">
                  <Zap className="h-6 w-6 inline mr-1" />
                  Fast
                </p>
              </div>
              <div className="p-3 bg-white/20 rounded-xl">
                <Star className="h-6 w-6" />
              </div>
            </div>
          </div>
        </div>

        {/* Sections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sections.map((section: Section) => (
            <div
              key={section.id}
              className="group bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-2xl hover:scale-105 transition-all duration-300 hover:border-blue-200"
            >
              {/* Card Header with Gradient */}
              <div className="h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>

              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-3">
                      <Settings className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                        {section.name}
                      </h3>
                      <p className="text-sm text-gray-500 font-mono bg-gray-100 px-2 py-1 rounded-md inline-block mt-1">
                        {section.route}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {section.isActive ? (
                      <div className="flex items-center space-x-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                        <Eye className="h-3 w-3" />
                        <span>Active</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-1 bg-gray-100 text-gray-500 px-3 py-1 rounded-full text-xs font-medium">
                        <EyeOff className="h-3 w-3" />
                        <span>Inactive</span>
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-6 line-clamp-2 leading-relaxed">
                  {section.description || 'No description provided'}
                </p>

                <div className="flex items-center justify-between text-xs text-gray-500 mb-6 bg-gray-50 p-3 rounded-lg">
                  <div className="flex items-center space-x-1">
                    <span className="font-medium">Order:</span>
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-bold">
                      #{section.order}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Shield className="h-3 w-3" />
                    <span>Created by: {section.createdByName}</span>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <Button
                    size="sm"
                    onClick={() => handleEdit(section)}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium py-2 px-4 rounded-xl transition-all duration-200 hover:scale-105 shadow-md"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Section
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setDeleteConfirm(section.id)}
                    className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-medium py-2 px-4 rounded-xl transition-all duration-200 hover:scale-105 shadow-md"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Enhanced Empty State */}
        {sections.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl shadow-lg border border-gray-100">
            <div className="max-w-md mx-auto">
              <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-full w-32 h-32 mx-auto mb-8 flex items-center justify-center">
                <Settings className="h-16 w-16 text-blue-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">No sections created yet</h3>
              <p className="text-gray-500 mb-8 text-lg leading-relaxed">
                Get started by creating your first dynamic section. Build powerful, customizable interfaces for your application.
              </p>
              <Button
                onClick={() => setIsModalOpen(true)}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold px-8 py-4 rounded-2xl shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl"
              >
                <Plus className="h-5 w-5 mr-2" />
                Create Your First Section
              </Button>
            </div>
          </div>
        )}

        {/* Section Modal */}
        <SectionModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          section={editingSection}
        />

        {/* Enhanced Delete Confirmation Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl border border-gray-100">
              <div className="text-center mb-6">
                <div className="p-4 bg-red-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <Trash2 className="h-8 w-8 text-red-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Delete Section</h3>
                <p className="text-gray-600 leading-relaxed">
                  Are you sure you want to delete this section? This action cannot be undone and will also remove the associated menu entry.
                </p>
              </div>
              <div className="flex space-x-4">
                <Button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-xl transition-all duration-200"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleDelete(deleteConfirm)}
                  disabled={deleteSection.isPending}
                  className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-medium py-3 px-6 rounded-xl transition-all duration-200 hover:scale-105 shadow-lg"
                >
                  {deleteSection.isPending ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Deleting...
                    </div>
                  ) : (
                    'Delete Section'
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import {
  X, Save, AlertCircle, Lightbulb, Eye, EyeOff, Sparkles,
  LayoutDashboard, Package, Users, FileText, Database, Globe, Layers, Monitor, PieChart, TrendingUp,
  Activity, Calendar, Clock, Folder, Archive, BookOpen, Briefcase, Camera, CreditCard, Download,
  Flag, Gift, Heart, Image, Inbox, Key, Lock, Mail, Map, MessageSquare, Music, Navigation,
  Paperclip, Phone, Play, Send, Share, ShoppingCart, Tag, Target, Upload, Video, Wifi, Wrench,
  Home, Star, Zap, Settings, Shield, BarChart3, Search, Filter, Plus, Edit, Trash, Bell, User
} from 'lucide-react';
import { Button } from './ui/Button';
import { useCreateSection, useUpdateSection } from '../hooks/useSections';
import { Section, CreateSectionDto, UpdateSectionDto } from '../types/section';
import { SectionTemplate } from '../types/sectionTemplate';
import { SectionTemplateSelector } from './SectionTemplateSelector';

interface SectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  section?: Section | null;
}

type ModalStep = 'template' | 'form';

// Professional icons for sections
const SECTION_ICONS = [
  { icon: LayoutDashboard, name: 'LayoutDashboard', label: 'Dashboard' },
  { icon: BarChart3, name: 'BarChart3', label: 'Analytics' },
  { icon: Users, name: 'Users', label: 'Users' },
  { icon: Package, name: 'Package', label: 'Products' },
  { icon: ShoppingCart, name: 'ShoppingCart', label: 'Orders' },
  { icon: CreditCard, name: 'CreditCard', label: 'Finance' },
  { icon: FileText, name: 'FileText', label: 'Reports' },
  { icon: Settings, name: 'Settings', label: 'Settings' },
  { icon: Calendar, name: 'Calendar', label: 'Tasks' },
  { icon: Phone, name: 'Phone', label: 'Support' },
  { icon: Archive, name: 'Archive', label: 'Inventory' },
  { icon: Send, name: 'Send', label: 'Shipping' },
  { icon: CreditCard, name: 'CreditCard', label: 'Payments' },
  { icon: BookOpen, name: 'BookOpen', label: 'Content' },
  { icon: Bell, name: 'Bell', label: 'Notifications' },
  { icon: Target, name: 'Target', label: 'Marketing' },
  { icon: User, name: 'User', label: 'Profile' },
  { icon: Shield, name: 'Shield', label: 'Security' },
  { icon: FileText, name: 'FileText', label: 'Documents' },
  { icon: Star, name: 'Star', label: 'Reviews' },
  { icon: TrendingUp, name: 'TrendingUp', label: 'Growth' },
  { icon: Activity, name: 'Activity', label: 'Activity' },
  { icon: PieChart, name: 'PieChart', label: 'Statistics' },
  { icon: Monitor, name: 'Monitor', label: 'System' },
  { icon: Database, name: 'Database', label: 'Database' },
  { icon: Globe, name: 'Globe', label: 'Website' },
  { icon: Mail, name: 'Mail', label: 'Email' },
  { icon: MessageSquare, name: 'MessageSquare', label: 'Messages' },
  { icon: Image, name: 'Image', label: 'Media' },
  { icon: Video, name: 'Video', label: 'Videos' },
  { icon: Music, name: 'Music', label: 'Audio' },
  { icon: Camera, name: 'Camera', label: 'Photos' },
  { icon: Map, name: 'Map', label: 'Location' },
  { icon: Clock, name: 'Clock', label: 'Time' },
  { icon: Key, name: 'Key', label: 'Access' },
  { icon: Lock, name: 'Lock', label: 'Security' },
  { icon: Briefcase, name: 'Briefcase', label: 'Business' },
  { icon: Folder, name: 'Folder', label: 'Files' },
  { icon: Download, name: 'Download', label: 'Downloads' },
  { icon: Upload, name: 'Upload', label: 'Uploads' },
  { icon: Search, name: 'Search', label: 'Search' },
  { icon: Filter, name: 'Filter', label: 'Filter' },
  { icon: Tag, name: 'Tag', label: 'Tags' },
  { icon: Flag, name: 'Flag', label: 'Flags' },
  { icon: Heart, name: 'Heart', label: 'Favorites' },
  { icon: Gift, name: 'Gift', label: 'Rewards' },
  { icon: Zap, name: 'Zap', label: 'Power' },
  { icon: Wifi, name: 'Wifi', label: 'Network' },
  { icon: Navigation, name: 'Navigation', label: 'Navigation' },
];

export function SectionModal({ isOpen, onClose, section }: SectionModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    route: '',
    icon: '',
    order: 0,
    isActive: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [currentStep, setCurrentStep] = useState<ModalStep>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<SectionTemplate | null>(null);

  const createSection = useCreateSection();
  const updateSection = useUpdateSection();

  const isEditing = !!section;
  const isLoading = createSection.isPending || updateSection.isPending;

  useEffect(() => {
    if (section) {
      // Editing existing section - skip template selection
      setCurrentStep('form');
      setFormData({
        name: section.name,
        description: section.description,
        route: section.route,
        icon: section.icon,
        order: section.order,
        isActive: section.isActive,
      });
    } else {
      // Creating new section - start with template selection
      setCurrentStep('template');
      setFormData({
        name: '',
        description: '',
        route: '',
        icon: '',
        order: 0,
        isActive: true,
      });
    }
    setErrors({});
    setShowIconPicker(false);
    setShowPreview(false);
    setSelectedTemplate(null);
  }, [section, isOpen]);

  // Auto-generate route from name
  const generateRoute = (name: string) => {
    return '/' + name.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
  };

  // Handle name change and auto-generate route if route is empty
  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      route: prev.route || generateRoute(name)
    }));
  };

  // Handle template selection
  const handleTemplateSelect = (template: SectionTemplate | null) => {
    if (template) {
      setSelectedTemplate(template);
      setFormData(prev => ({
        ...prev,
        name: template.name,
        description: template.description,
        route: template.suggestedRoute,
        icon: template.icon,
      }));
    } else {
      setSelectedTemplate(null);
    }
    setCurrentStep('form');
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Section name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Section name must be at least 2 characters';
    } else if (formData.name.trim().length > 50) {
      newErrors.name = 'Section name must be less than 50 characters';
    }

    // Route validation
    if (!formData.route.trim()) {
      newErrors.route = 'Route is required';
    } else if (!formData.route.startsWith('/')) {
      newErrors.route = 'Route must start with /';
    } else if (!/^\/[a-z0-9\-\/]+$/.test(formData.route)) {
      newErrors.route = 'Route can only contain lowercase letters, numbers, hyphens, and forward slashes';
    } else if (formData.route === '/' || formData.route === '/dashboard' || formData.route === '/users' || formData.route === '/products' || formData.route === '/roles' || formData.route === '/sections') {
      newErrors.route = 'This route is reserved. Please choose a different route.';
    }

    // Description validation
    if (formData.description.trim().length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }

    // Order validation
    if (formData.order < 0) {
      newErrors.order = 'Order must be a positive number';
    }

    // Icon validation
    if (!formData.icon.trim()) {
      newErrors.icon = 'Please select an icon for the section';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      if (isEditing && section) {
        const updateData: UpdateSectionDto = {
          name: formData.name.trim(),
          description: formData.description.trim(),
          route: formData.route.trim(),
          icon: formData.icon.trim(),
          order: formData.order,
          isActive: formData.isActive,
        };
        await updateSection.mutateAsync({ id: section.id, data: updateData });
      } else {
        const createData: CreateSectionDto = {
          name: formData.name.trim(),
          description: formData.description.trim(),
          route: formData.route.trim(),
          icon: formData.icon.trim(),
          order: formData.order,
        };
        await createSection.mutateAsync(createData);
      }
      onClose();
    } catch (error: any) {
      console.error('Failed to save section:', error);
      setErrors({ submit: error.message || 'Failed to save section' });
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (!isOpen) return null;

  // Show template selector for new sections
  if (currentStep === 'template') {
    return (
      <SectionTemplateSelector
        onSelectTemplate={handleTemplateSelect}
        onClose={onClose}
      />
    );
  }

  // Show form for editing or after template selection
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {isEditing ? 'Edit Section' : 'Create New Section'}
            </h2>
            {selectedTemplate && !isEditing && (
              <div className="flex items-center mt-2 text-sm text-blue-600">
                <Sparkles className="h-4 w-4 mr-1" />
                Using template: {selectedTemplate.name}
                <button
                  onClick={() => setCurrentStep('template')}
                  className="ml-2 text-blue-500 hover:text-blue-700 underline"
                >
                  Change
                </button>
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <span className="text-red-700 text-sm">{errors.submit}</span>
            </div>
          )}

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Section Name *
            </label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.name ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="e.g., Customer Management, Order Processing"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            {formData.name && !isEditing && (
              <div className="mt-1 flex items-center text-xs text-blue-600">
                <Lightbulb className="h-3 w-3 mr-1" />
                Route will be: {generateRoute(formData.name)}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.description ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Brief description of what this section manages"
              maxLength={500}
            />
            <div className="flex justify-between items-center mt-1">
              {errors.description && <p className="text-red-500 text-xs">{errors.description}</p>}
              <p className="text-gray-400 text-xs ml-auto">
                {formData.description.length}/500 characters
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="route" className="block text-sm font-medium text-gray-700 mb-1">
              Route *
            </label>
            <input
              type="text"
              id="route"
              value={formData.route}
              onChange={(e) => handleInputChange('route', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.route ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="e.g., /orders, /inventory"
            />
            {errors.route && <p className="text-red-500 text-xs mt-1">{errors.route}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Icon *
            </label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <div className={`w-12 h-12 border-2 rounded-lg flex items-center justify-center ${
                  formData.icon ? 'border-blue-300 bg-gradient-to-br from-blue-50 to-indigo-100' : 'border-gray-300 bg-gray-50'
                }`}>
                  {formData.icon ? (
                    React.createElement(
                      SECTION_ICONS.find(item => item.name === formData.icon)?.icon || Settings,
                      { className: "h-6 w-6 text-blue-600" }
                    )
                  ) : (
                    <span className="text-gray-400 text-xl">?</span>
                  )}
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) => handleInputChange('icon', e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.icon ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Icon name (e.g., LayoutDashboard)"
                    readOnly
                  />
                </div>
                <Button
                  type="button"
                  onClick={() => setShowIconPicker(!showIconPicker)}
                  className="px-3 py-2 text-sm bg-gray-100 text-gray-700 hover:bg-gray-200"
                >
                  {showIconPicker ? 'Hide' : 'Pick'}
                </Button>
              </div>
              {errors.icon && <p className="text-red-500 text-xs">{errors.icon}</p>}

              {showIconPicker && (
                <div className="border border-gray-200 rounded-lg p-4 bg-gradient-to-br from-gray-50 to-white max-h-64 overflow-y-auto shadow-inner">
                  <div className="grid grid-cols-8 gap-3">
                    {SECTION_ICONS.map((iconItem, index) => {
                      const IconComponent = iconItem.icon;
                      const isSelected = formData.icon === iconItem.name;
                      return (
                        <button
                          key={index}
                          type="button"
                          onClick={() => {
                            handleInputChange('icon', iconItem.name);
                            setShowIconPicker(false);
                          }}
                          className={`
                            w-10 h-10 flex items-center justify-center rounded-lg transition-all duration-200 border-2
                            ${isSelected
                              ? 'bg-blue-100 border-blue-300 text-blue-700 shadow-md scale-105'
                              : 'bg-white border-gray-200 text-gray-600 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 hover:scale-105 shadow-sm'
                            }
                          `}
                          title={iconItem.label}
                        >
                          <IconComponent className="h-5 w-5" />
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 text-xs text-gray-500 text-center">
                    Click an icon to select it for your section
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="order" className="block text-sm font-medium text-gray-700 mb-1">
              Display Order
            </label>
            <input
              type="number"
              id="order"
              value={formData.order}
              onChange={(e) => handleInputChange('order', parseInt(e.target.value) || 0)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.order ? 'border-red-300' : 'border-gray-300'
              }`}
              min="0"
              placeholder="0"
            />
            {errors.order && <p className="text-red-500 text-xs mt-1">{errors.order}</p>}
            <p className="text-gray-500 text-xs mt-1">Leave as 0 to auto-assign the next available order</p>
          </div>

          {isEditing && (
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => handleInputChange('isActive', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="isActive" className="ml-2 block text-sm text-gray-700">
                Active (visible to users)
              </label>
            </div>
          )}

          {/* Preview Section */}
          {showPreview && formData.name && formData.icon && (
            <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
              <h4 className="text-sm font-medium text-blue-900 mb-3">Preview</h4>
              <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-gradient-to-br from-blue-100 to-indigo-200 rounded-lg shadow-sm">
                    {React.createElement(
                      SECTION_ICONS.find(item => item.name === formData.icon)?.icon || Settings,
                      { className: "h-6 w-6 text-blue-700" }
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{formData.name}</h3>
                    <p className="text-sm text-gray-500 font-mono bg-gray-100 px-2 py-1 rounded">{formData.route}</p>
                    {formData.description && (
                      <p className="text-sm text-gray-600 mt-1">{formData.description}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between items-center pt-4 border-t border-gray-200">
            <Button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className="px-3 py-2 text-sm text-blue-600 bg-blue-50 hover:bg-blue-100"
              disabled={!formData.name || !formData.icon}
            >
              {showPreview ? <EyeOff className="h-4 w-4 mr-1" /> : <Eye className="h-4 w-4 mr-1" />}
              {showPreview ? 'Hide Preview' : 'Show Preview'}
            </Button>

            <div className="flex space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {isEditing ? 'Updating...' : 'Creating...'}
                </div>
              ) : (
                <div className="flex items-center">
                  <Save className="h-4 w-4 mr-2" />
                  {isEditing ? 'Update Section' : 'Create Section'}
                </div>
              )}
            </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

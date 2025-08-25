import React, { useState } from 'react';
import { FileText, Download, Calendar, Filter, Search, Eye } from 'lucide-react';
import { Button } from '../components/ui/Button';

export function Reports() {
  const [selectedReport, setSelectedReport] = useState('');
  const [dateRange, setDateRange] = useState('last-30-days');

  const reportTypes = [
    { id: 'sales', name: 'Sales Report', description: 'Detailed sales analytics and trends' },
    { id: 'users', name: 'User Activity Report', description: 'User engagement and activity metrics' },
    { id: 'products', name: 'Product Performance', description: 'Product sales and inventory analysis' },
    { id: 'financial', name: 'Financial Summary', description: 'Revenue, expenses, and profit analysis' },
  ];

  const generatedReports = [
    {
      id: 1,
      name: 'Monthly Sales Report - December 2024',
      type: 'Sales Report',
      generatedAt: '2024-01-15 10:30 AM',
      size: '2.4 MB',
      status: 'Ready'
    },
    {
      id: 2,
      name: 'User Activity Report - Q4 2024',
      type: 'User Activity Report',
      generatedAt: '2024-01-14 03:45 PM',
      size: '1.8 MB',
      status: 'Ready'
    },
    {
      id: 3,
      name: 'Product Performance - December 2024',
      type: 'Product Performance',
      generatedAt: '2024-01-13 09:15 AM',
      size: '3.1 MB',
      status: 'Ready'
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl p-8 text-white shadow-lg">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-white bg-opacity-20 rounded-xl">
            <FileText className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold mb-2">Reports Center</h1>
            <p className="text-blue-100">
              Generate, view, and download comprehensive business reports
            </p>
          </div>
        </div>
      </div>

      {/* Report Generation */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Generate New Report</h3>
          <p className="text-gray-600 mt-1">Create custom reports based on your data</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Report Type
              </label>
              <select
                value={selectedReport}
                onChange={(e) => setSelectedReport(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select a report type</option>
                {reportTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
              {selectedReport && (
                <p className="text-sm text-gray-600 mt-2">
                  {reportTypes.find(t => t.id === selectedReport)?.description}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Range
              </label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="last-7-days">Last 7 days</option>
                <option value="last-30-days">Last 30 days</option>
                <option value="last-90-days">Last 90 days</option>
                <option value="last-year">Last year</option>
                <option value="custom">Custom range</option>
              </select>
            </div>
          </div>
          <div className="mt-6">
            <Button
              disabled={!selectedReport}
              className="bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-300"
            >
              <FileText className="h-4 w-4 mr-2" />
              Generate Report
            </Button>
          </div>
        </div>
      </div>

      {/* Generated Reports */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Generated Reports</h3>
              <p className="text-gray-600 mt-1">View and download your previously generated reports</p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search reports..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <Button className="bg-gray-100 text-gray-700 hover:bg-gray-200">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Report Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Generated
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Size
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {generatedReports.map((report) => (
                <tr key={report.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <FileText className="h-5 w-5 text-gray-400 mr-3" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{report.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-600">{report.type}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-600">{report.generatedAt}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-600">{report.size}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                      {report.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Report Statistics</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total Reports</span>
              <span className="text-lg font-semibold text-gray-900">24</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">This Month</span>
              <span className="text-lg font-semibold text-blue-600">8</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Downloads</span>
              <span className="text-lg font-semibold text-green-600">156</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Popular Reports</h3>
          <div className="space-y-2">
            <div className="text-sm text-gray-600">1. Sales Report</div>
            <div className="text-sm text-gray-600">2. User Activity</div>
            <div className="text-sm text-gray-600">3. Financial Summary</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Scheduled Reports</h3>
          <div className="space-y-2">
            <div className="text-sm text-gray-600">Weekly Sales - Every Monday</div>
            <div className="text-sm text-gray-600">Monthly Summary - 1st of month</div>
            <div className="text-sm text-gray-600">Quarterly Review - End of quarter</div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { FileText, Download, Edit, Eye, Plus, Search, Filter } from 'lucide-react';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingReport, setEditingReport] = useState({
    clinical_history: '',
    technique: '',
    findings: '',
    impression: '',
    recommendations: ''
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    // Mock data for demo
    setReports([
      {
        id: 1,
        title: 'Chest X-Ray Analysis - John Doe',
        patient_name: 'John Doe',
        image_type: 'X-Ray',
        status: 'final',
        ai_generated: true,
        created_at: '2024-01-15T10:30:00Z',
        clinical_history: 'Patient presents with chest pain and shortness of breath.',
        technique: 'Posteroanterior and lateral chest radiographs were obtained.',
        findings: 'The lungs are clear bilaterally. No focal consolidation, pleural effusion, or pneumothorax. Heart size is normal. Mediastinal contours are unremarkable.',
        impression: 'Normal chest radiograph.',
        recommendations: 'No further imaging required at this time. Clinical correlation recommended.'
      },
      {
        id: 2,
        title: 'CT Scan Report - Jane Smith',
        patient_name: 'Jane Smith',
        image_type: 'CT Scan',
        status: 'draft',
        ai_generated: true,
        created_at: '2024-01-20T14:15:00Z',
        clinical_history: 'Follow-up for pulmonary nodule.',
        technique: 'Contrast-enhanced CT of the chest was performed.',
        findings: 'Previously identified 8mm nodule in the right upper lobe is stable in size and appearance.',
        impression: 'Stable pulmonary nodule.',
        recommendations: 'Continue routine surveillance imaging in 6 months.'
      }
    ]);
  };

  const generateReport = async (imageId) => {
    // Mock AI report generation
    const newReport = {
      id: Date.now(),
      title: `AI Generated Report - ${Date.now()}`,
      patient_name: 'New Patient',
      image_type: 'X-Ray',
      status: 'draft',
      ai_generated: true,
      created_at: new Date().toISOString(),
      clinical_history: 'AI-generated clinical history based on image analysis.',
      technique: 'Standard radiographic technique employed.',
      findings: 'AI analysis indicates normal anatomical structures with no acute abnormalities detected.',
      impression: 'Normal study as interpreted by AI analysis.',
      recommendations: 'Clinical correlation recommended. Follow-up as clinically indicated.'
    };
    
    setReports([newReport, ...reports]);
    setSelectedReport(newReport);
  };

  const handleEditReport = (report) => {
    setEditingReport({
      clinical_history: report.clinical_history,
      technique: report.technique,
      findings: report.findings,
      impression: report.impression,
      recommendations: report.recommendations
    });
    setShowEditor(true);
  };

  const saveReport = () => {
    if (selectedReport) {
      const updatedReports = reports.map(report =>
        report.id === selectedReport.id
          ? { ...report, ...editingReport, status: 'final' }
          : report
      );
      setReports(updatedReports);
      setSelectedReport({ ...selectedReport, ...editingReport, status: 'final' });
    }
    setShowEditor(false);
  };

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.patient_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || report.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Medical Reports</h1>
        <button
          onClick={() => generateReport()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Generate Report</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Reports List */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-4 border-b space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search reports..."
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Reports</option>
                <option value="draft">Draft</option>
                <option value="final">Final</option>
              </select>
            </div>
            
            <div className="max-h-96 overflow-y-auto">
              {filteredReports.map((report) => (
                <div
                  key={report.id}
                  className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
                    selectedReport?.id === report.id ? 'bg-blue-50 border-blue-200' : ''
                  }`}
                  onClick={() => setSelectedReport(report)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900 truncate">{report.title}</div>
                      <div className="text-xs text-gray-500 mt-1">{report.patient_name} • {report.image_type}</div>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          report.status === 'final' 
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {report.status}
                        </span>
                        {report.ai_generated && (
                          <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-800">
                            AI
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {new Date(report.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Report Viewer */}
        <div className="lg:col-span-2">
          {selectedReport ? (
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-4 border-b flex justify-between items-center">
                <h2 className="text-lg font-semibold">{selectedReport.title}</h2>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEditReport(selectedReport)}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-1 rounded flex items-center space-x-1"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                  <button className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded flex items-center space-x-1">
                    <Download className="w-4 h-4" />
                    <span>Export</span>
                  </button>
                </div>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><strong>Patient:</strong> {selectedReport.patient_name}</div>
                  <div><strong>Study Type:</strong> {selectedReport.image_type}</div>
                  <div><strong>Status:</strong> 
                    <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                      selectedReport.status === 'final' 
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {selectedReport.status}
                    </span>
                  </div>
                  <div><strong>Generated:</strong> {new Date(selectedReport.created_at).toLocaleString()}</div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">CLINICAL HISTORY</h3>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedReport.clinical_history}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">TECHNIQUE</h3>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedReport.technique}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">FINDINGS</h3>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedReport.findings}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">IMPRESSION</h3>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg font-medium">{selectedReport.impression}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">RECOMMENDATIONS</h3>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedReport.recommendations}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border h-96 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>Select a report to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Report Editor Modal */}
      {showEditor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-screen overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Edit Medical Report</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Clinical History</label>
                <textarea
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  value={editingReport.clinical_history}
                  onChange={(e) => setEditingReport({...editingReport, clinical_history: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Technique</label>
                <textarea
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="2"
                  value={editingReport.technique}
                  onChange={(e) => setEditingReport({...editingReport, technique: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Findings</label>
                <textarea
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="4"
                  value={editingReport.findings}
                  onChange={(e) => setEditingReport({...editingReport, findings: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Impression</label>
                <textarea
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="2"
                  value={editingReport.impression}
                  onChange={(e) => setEditingReport({...editingReport, impression: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Recommendations</label>
                <textarea
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="2"
                  value={editingReport.recommendations}
                  onChange={(e) => setEditingReport({...editingReport, recommendations: e.target.value})}
                />
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={saveReport}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700"
              >
                Save Report
              </button>
              <button
                onClick={() => setShowEditor(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
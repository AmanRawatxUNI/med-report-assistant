import React, { useState, useEffect } from 'react';
import { Brain, Zap, Target, TrendingUp, AlertCircle, CheckCircle, Clock } from 'lucide-react';

const AIAnalysis = () => {
  const [analyses, setAnalyses] = useState([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [isRunningAnalysis, setIsRunningAnalysis] = useState(false);
  const [analysisQueue, setAnalysisQueue] = useState([]);

  useEffect(() => {
    fetchAnalyses();
    // Simulate real-time updates
    const interval = setInterval(() => {
      updateAnalysisStatus();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchAnalyses = () => {
    // Mock data for demo
    setAnalyses([
      {
        id: 1,
        image_id: 1,
        patient_name: 'John Doe',
        image_type: 'Chest X-Ray',
        status: 'completed',
        confidence: 0.94,
        processing_time: 2.3,
        created_at: '2024-01-15T10:30:00Z',
        findings: [
          { type: 'Normal lung fields', confidence: 0.96, severity: 'normal' },
          { type: 'Clear cardiac silhouette', confidence: 0.92, severity: 'normal' },
          { type: 'No acute abnormalities', confidence: 0.89, severity: 'normal' }
        ],
        quality_metrics: {
          sharpness: 0.87,
          contrast: 0.91,
          positioning: 0.94,
          overall: 0.91
        },
        ai_model: 'GPT-4V + ResNet-50'
      },
      {
        id: 2,
        image_id: 2,
        patient_name: 'Jane Smith',
        image_type: 'CT Chest',
        status: 'processing',
        confidence: null,
        processing_time: null,
        created_at: '2024-01-20T14:15:00Z',
        findings: [],
        quality_metrics: null,
        ai_model: 'GPT-4V + 3D CNN'
      },
      {
        id: 3,
        image_id: 3,
        patient_name: 'Bob Johnson',
        image_type: 'Chest X-Ray',
        status: 'completed',
        confidence: 0.78,
        processing_time: 3.1,
        created_at: '2024-01-22T09:45:00Z',
        findings: [
          { type: 'Possible consolidation', confidence: 0.73, severity: 'moderate' },
          { type: 'Right lower lobe opacity', confidence: 0.81, severity: 'moderate' },
          { type: 'Recommend clinical correlation', confidence: 0.85, severity: 'high' }
        ],
        quality_metrics: {
          sharpness: 0.82,
          contrast: 0.79,
          positioning: 0.88,
          overall: 0.83
        },
        ai_model: 'GPT-4V + ResNet-50'
      }
    ]);
  };

  const updateAnalysisStatus = () => {
    setAnalyses(prev => prev.map(analysis => {
      if (analysis.status === 'processing') {
        // Simulate completion
        return {
          ...analysis,
          status: 'completed',
          confidence: 0.85 + Math.random() * 0.1,
          processing_time: 2 + Math.random() * 2,
          findings: [
            { type: 'Analysis completed', confidence: 0.85, severity: 'normal' },
            { type: 'No acute findings', confidence: 0.90, severity: 'normal' }
          ],
          quality_metrics: {
            sharpness: 0.8 + Math.random() * 0.15,
            contrast: 0.8 + Math.random() * 0.15,
            positioning: 0.8 + Math.random() * 0.15,
            overall: 0.8 + Math.random() * 0.15
          }
        };
      }
      return analysis;
    }));
  };

  const runNewAnalysis = () => {
    if (isRunningAnalysis) return;
    
    setIsRunningAnalysis(true);
    
    const patientNames = ['John Doe', 'Jane Smith', 'Robert Johnson', 'Emily Davis', 'Michael Brown', 'Sarah Wilson'];
    const imageTypes = ['Chest X-Ray', 'CT Chest', 'MRI Brain', 'Ultrasound', 'Mammography'];
    
    const newAnalysis = {
      id: Date.now(),
      image_id: Date.now(),
      patient_name: patientNames[Math.floor(Math.random() * patientNames.length)],
      image_type: imageTypes[Math.floor(Math.random() * imageTypes.length)],
      status: 'processing',
      confidence: null,
      processing_time: null,
      created_at: new Date().toISOString(),
      findings: [],
      quality_metrics: null,
      ai_model: 'GPT-4V + ResNet-50'
    };
    
    setAnalyses([newAnalysis, ...analyses]);
    setSelectedAnalysis(newAnalysis);
    
    // Simulate realistic processing time (3-8 seconds)
    const processingTime = 3000 + Math.random() * 5000;
    
    setTimeout(() => {
      // Complete the analysis with realistic results
      const completedAnalysis = {
        ...newAnalysis,
        status: 'completed',
        confidence: 0.75 + Math.random() * 0.2,
        processing_time: processingTime / 1000,
        findings: [
          { type: 'Normal anatomical structures', confidence: 0.92, severity: 'normal' },
          { type: 'No acute abnormalities detected', confidence: 0.88, severity: 'normal' },
          { type: 'Good image quality', confidence: 0.95, severity: 'normal' }
        ],
        quality_metrics: {
          sharpness: 0.85 + Math.random() * 0.1,
          contrast: 0.80 + Math.random() * 0.15,
          positioning: 0.90 + Math.random() * 0.08,
          overall: 0.85 + Math.random() * 0.1
        }
      };
      
      setAnalyses(prev => prev.map(a => a.id === newAnalysis.id ? completedAnalysis : a));
      setSelectedAnalysis(completedAnalysis);
      setIsRunningAnalysis(false);
      
      // Show completion notification
      alert(`AI Analysis completed for ${completedAnalysis.patient_name}!\nConfidence: ${(completedAnalysis.confidence * 100).toFixed(1)}%`);
    }, processingTime);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'processing':
        return <Clock className="w-5 h-5 text-yellow-500 animate-spin" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high':
        return 'text-red-600 bg-red-50';
      case 'moderate':
        return 'text-yellow-600 bg-yellow-50';
      case 'normal':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">AI Analysis Dashboard</h1>
        <div className="flex space-x-3">
          <button
            onClick={runNewAnalysis}
            disabled={isRunningAnalysis}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isRunningAnalysis ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Brain className="w-4 h-4" />
            )}
            <span>{isRunningAnalysis ? 'Processing...' : 'Run New Analysis'}</span>
          </button>
          
          <button
            onClick={() => {
              setAnalyses([]);
              setSelectedAnalysis(null);
            }}
            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span>Clear All</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <Brain className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">Total Analyses</h3>
              <p className="text-2xl font-bold text-blue-600">{analyses.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">Completed</h3>
              <p className="text-2xl font-bold text-green-600">
                {analyses.filter(a => a.status === 'completed').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
              <Clock className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">Processing</h3>
              <p className="text-2xl font-bold text-yellow-600">
                {analyses.filter(a => a.status === 'processing').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">Avg Confidence</h3>
              <p className="text-2xl font-bold text-purple-600">
                {(analyses.filter(a => a.confidence).reduce((acc, a) => acc + a.confidence, 0) / 
                  analyses.filter(a => a.confidence).length * 100 || 0).toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Analysis List */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold">Recent Analyses</h2>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {analyses.map((analysis) => (
                <div
                  key={analysis.id}
                  className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
                    selectedAnalysis?.id === analysis.id ? 'bg-blue-50 border-blue-200' : ''
                  }`}
                  onClick={() => setSelectedAnalysis(analysis)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm font-medium text-gray-900">{analysis.patient_name}</div>
                    {getStatusIcon(analysis.status)}
                  </div>
                  <div className="text-xs text-gray-500 mb-2">{analysis.image_type}</div>
                  {analysis.confidence && (
                    <div className="text-xs text-gray-600">
                      Confidence: {(analysis.confidence * 100).toFixed(1)}%
                    </div>
                  )}
                  <div className="text-xs text-gray-400 mt-1">
                    {new Date(analysis.created_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Analysis Details */}
        <div className="lg:col-span-2">
          {selectedAnalysis ? (
            <div className="space-y-6">
              {/* Analysis Overview */}
              <div className="bg-white rounded-lg shadow-sm border">
                <div className="p-4 border-b">
                  <h2 className="text-lg font-semibold">Analysis Details</h2>
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-gray-500">Patient</div>
                      <div className="font-medium">{selectedAnalysis.patient_name}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Image Type</div>
                      <div className="font-medium">{selectedAnalysis.image_type}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">AI Model</div>
                      <div className="font-medium">{selectedAnalysis.ai_model}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Processing Time</div>
                      <div className="font-medium">
                        {selectedAnalysis.processing_time ? 
                          `${selectedAnalysis.processing_time.toFixed(1)}s` : 
                          'Processing...'
                        }
                      </div>
                    </div>
                  </div>

                  {selectedAnalysis.confidence && (
                    <div className="mb-4">
                      <div className="text-sm text-gray-500 mb-1">Overall Confidence</div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${selectedAnalysis.confidence * 100}%` }}
                        />
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {(selectedAnalysis.confidence * 100).toFixed(1)}%
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Findings */}
              {selectedAnalysis.findings.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm border">
                  <div className="p-4 border-b">
                    <h2 className="text-lg font-semibold">AI Findings</h2>
                  </div>
                  <div className="p-4 space-y-3">
                    {selectedAnalysis.findings.map((finding, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium">{finding.type}</div>
                          <div className="text-sm text-gray-600">
                            Confidence: {(finding.confidence * 100).toFixed(1)}%
                          </div>
                        </div>
                        <span className={`px-3 py-1 text-xs rounded-full ${getSeverityColor(finding.severity)}`}>
                          {finding.severity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quality Metrics */}
              {selectedAnalysis.quality_metrics && (
                <div className="bg-white rounded-lg shadow-sm border">
                  <div className="p-4 border-b">
                    <h2 className="text-lg font-semibold">Image Quality Assessment</h2>
                  </div>
                  <div className="p-4 space-y-4">
                    {Object.entries(selectedAnalysis.quality_metrics).map(([metric, value]) => (
                      <div key={metric}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="capitalize">{metric.replace('_', ' ')}</span>
                          <span>{(value * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              value > 0.8 ? 'bg-green-500' : 
                              value > 0.6 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${value * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Processing Status */}
              {selectedAnalysis.status === 'processing' && (
                <div className="bg-white rounded-lg shadow-sm border">
                  <div className="p-4 border-b">
                    <h2 className="text-lg font-semibold">Processing Status</h2>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                      <div>
                        <div className="font-medium">AI Analysis in Progress</div>
                        <div className="text-sm text-gray-600">
                          Running computer vision models and generating insights...
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border h-96 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <Brain className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>Select an analysis to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIAnalysis;
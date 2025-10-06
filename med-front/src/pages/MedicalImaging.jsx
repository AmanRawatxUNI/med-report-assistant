import React, { useState, useEffect, useRef } from 'react';
import { Upload, Image, Zap, Download, Eye, Trash2, Play, Square } from 'lucide-react';

const MedicalImaging = () => {
  const [images, setImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [patients, setPatients] = useState([]);
  const [uploadData, setUploadData] = useState({
    patient_id: '', image_type: '', description: ''
  });
  const canvasRef = useRef(null);
  const [annotations, setAnnotations] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    fetchImages();
    fetchPatients();
  }, []);

  const fetchImages = async () => {
    // Mock data for demo
    setImages([
      {
        id: 1,
        filename: 'chest_xray_001.jpg',
        image_type: 'X-Ray',
        patient_name: 'John Doe',
        created_at: '2024-01-15',
        analysis_status: 'completed',
        file_path: '/api/placeholder/400/400'
      },
      {
        id: 2,
        filename: 'ct_scan_002.dcm',
        image_type: 'CT Scan',
        patient_name: 'Jane Smith',
        created_at: '2024-01-20',
        analysis_status: 'pending',
        file_path: '/api/placeholder/400/400'
      }
    ]);
  };

  const fetchPatients = async () => {
    setPatients([
      { id: 1, name: 'John Doe' },
      { id: 2, name: 'Jane Smith' },
      { id: 3, name: 'Robert Johnson' },
      { id: 4, name: 'Emily Davis' },
      { id: 5, name: 'Michael Brown' }
    ]);
  };

  const handleImageUpload = async (e) => {
    e.preventDefault();
    const fileInput = document.getElementById('imageFile');
    
    if (!fileInput.files[0]) {
      alert('Please select an image file.');
      return;
    }
    
    if (!uploadData.patient_id || !uploadData.image_type) {
      alert('Please fill in all required fields.');
      return;
    }
    
    const file = fileInput.files[0];
    
    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/dicom'];
    if (!validTypes.includes(file.type) && !file.name.toLowerCase().endsWith('.dcm')) {
      alert('Please upload a valid image file (JPG, PNG, DICOM).');
      return;
    }
    
    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB.');
      return;
    }
    
    try {
      const newImage = {
        id: Date.now(),
        filename: file.name,
        image_type: uploadData.image_type,
        patient_name: patients.find(p => p.id == uploadData.patient_id)?.name || 'Unknown',
        created_at: new Date().toISOString(),
        analysis_status: 'pending',
        file_path: URL.createObjectURL(file),
        description: uploadData.description,
        file_size: (file.size / 1024 / 1024).toFixed(2) + ' MB'
      };
      
      setImages([newImage, ...images]);
      setShowUploadModal(false);
      setUploadData({ patient_id: '', image_type: '', description: '' });
      
      // Reset file input
      fileInput.value = '';
      
      // Auto-select the uploaded image
      setSelectedImage(newImage);
      
      alert(`Image "${file.name}" uploaded successfully! Starting AI analysis...`);
      
      // Auto-start analysis after 1 second
      setTimeout(() => {
        analyzeImage(newImage.id);
      }, 1000);
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload image. Please try again.');
    }
  };

  const analyzeImage = async (imageId) => {
    setIsAnalyzing(true);
    
    // Mock AI analysis
    setTimeout(() => {
      const mockResults = {
        findings: [
          { type: 'Normal', confidence: 0.92, location: 'Lung fields clear' },
          { type: 'Possible consolidation', confidence: 0.67, location: 'Right lower lobe' }
        ],
        quality_score: 0.89,
        recommendations: [
          'Clinical correlation recommended',
          'Follow-up imaging in 6 months'
        ],
        segmentation: {
          lung_area: 0.78,
          heart_ratio: 0.45
        }
      };
      
      setAnalysisResults(mockResults);
      setIsAnalyzing(false);
      
      // Update image status
      setImages(images.map(img => 
        img.id === imageId ? { ...img, analysis_status: 'completed' } : img
      ));
    }, 3000);
  };

  const handleCanvasClick = (e) => {
    if (!selectedImage) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const newAnnotation = {
      id: Date.now(),
      x: x,
      y: y,
      type: 'point',
      label: 'Finding',
      timestamp: new Date().toISOString()
    };
    
    setAnnotations([...annotations, newAnnotation]);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Medical Imaging</h1>
        <button
          onClick={() => setShowUploadModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Image</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Image List */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold">Medical Images</h2>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {images.map((image) => (
                <div
                  key={image.id}
                  className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
                    selectedImage?.id === image.id ? 'bg-blue-50 border-blue-200' : ''
                  }`}
                  onClick={() => setSelectedImage(image)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                      <Image className="w-6 h-6 text-gray-500" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">{image.filename}</div>
                      <div className="text-xs text-gray-500">{image.image_type} • {image.patient_name}</div>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          image.analysis_status === 'completed' 
                            ? 'bg-green-100 text-green-800'
                            : image.analysis_status === 'processing'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {image.analysis_status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Image Viewer & Analysis */}
        <div className="lg:col-span-2">
          {selectedImage ? (
            <div className="space-y-6">
              {/* Image Viewer */}
              <div className="bg-white rounded-lg shadow-sm border">
                <div className="p-4 border-b flex justify-between items-center">
                  <h2 className="text-lg font-semibold">{selectedImage.filename}</h2>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => analyzeImage(selectedImage.id)}
                      disabled={isAnalyzing || selectedImage.analysis_status === 'completed'}
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded flex items-center space-x-1 disabled:opacity-50"
                    >
                      {isAnalyzing ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      <span>
                        {isAnalyzing ? 'Analyzing...' : 
                         selectedImage.analysis_status === 'completed' ? 'Analyzed' : 'Analyze'}
                      </span>
                    </button>
                    <button className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded flex items-center space-x-1">
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
                <div className="p-4">
                  <div className="relative">
                    <canvas
                      ref={canvasRef}
                      width={600}
                      height={400}
                      className="border rounded-lg cursor-crosshair"
                      onClick={handleCanvasClick}
                      style={{
                        backgroundImage: `url(${selectedImage.file_path})`,
                        backgroundSize: 'contain',
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'center'
                      }}
                    />
                    {/* Annotations */}
                    {annotations.map((annotation) => (
                      <div
                        key={annotation.id}
                        className="absolute w-3 h-3 bg-red-500 rounded-full border-2 border-white"
                        style={{
                          left: annotation.x - 6,
                          top: annotation.y - 6,
                          transform: 'translate(0, 0)'
                        }}
                        title={annotation.label}
                      />
                    ))}
                  </div>
                  <div className="mt-4 text-sm text-gray-600">
                    <p><strong>Type:</strong> {selectedImage.image_type}</p>
                    <p><strong>Patient:</strong> {selectedImage.patient_name}</p>
                    <p><strong>Uploaded:</strong> {new Date(selectedImage.created_at).toLocaleDateString()}</p>
                    <p className="mt-2 text-xs text-gray-500">Click on the image to add annotations</p>
                  </div>
                </div>
              </div>

              {/* Analysis Results */}
              {analysisResults && (
                <div className="bg-white rounded-lg shadow-sm border">
                  <div className="p-4 border-b">
                    <h2 className="text-lg font-semibold">AI Analysis Results</h2>
                  </div>
                  <div className="p-4 space-y-4">
                    <div>
                      <h3 className="font-medium text-gray-900 mb-2">Findings</h3>
                      <div className="space-y-2">
                        {analysisResults.findings.map((finding, index) => (
                          <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                            <div>
                              <div className="font-medium">{finding.type}</div>
                              <div className="text-sm text-gray-600">{finding.location}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-medium">
                                {(finding.confidence * 100).toFixed(1)}% confidence
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium text-gray-900 mb-2">Quality Assessment</h3>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex justify-between">
                          <span>Image Quality Score</span>
                          <span className="font-medium">{(analysisResults.quality_score * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium text-gray-900 mb-2">Recommendations</h3>
                      <ul className="space-y-1">
                        {analysisResults.recommendations.map((rec, index) => (
                          <li key={index} className="text-sm text-gray-700">• {rec}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border h-96 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <Image className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>Select an image to view and analyze</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Upload Medical Image</h3>
            <form onSubmit={handleImageUpload} className="space-y-4">
              <select
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                value={uploadData.patient_id}
                onChange={(e) => setUploadData({...uploadData, patient_id: e.target.value})}
                required
              >
                <option value="">Select Patient</option>
                {patients.map(patient => (
                  <option key={patient.id} value={patient.id}>{patient.name}</option>
                ))}
              </select>
              
              <select
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                value={uploadData.image_type}
                onChange={(e) => setUploadData({...uploadData, image_type: e.target.value})}
                required
              >
                <option value="">Select Image Type</option>
                <option value="X-Ray">X-Ray</option>
                <option value="CT Scan">CT Scan</option>
                <option value="MRI">MRI</option>
                <option value="Ultrasound">Ultrasound</option>
              </select>

              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                <input
                  type="file"
                  id="imageFile"
                  accept="image/*,.dcm,.dicom"
                  className="hidden"
                  required
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const label = document.querySelector('label[for="imageFile"] .file-name');
                      if (label) {
                        label.textContent = `Selected: ${file.name}`;
                      }
                    }
                  }}
                />
                <label htmlFor="imageFile" className="cursor-pointer block">
                  <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <div className="text-gray-600 mb-1">Click to upload or drag and drop</div>
                  <div className="text-sm text-gray-400 mb-2">PNG, JPG, DICOM up to 10MB</div>
                  <div className="file-name text-xs text-blue-600 font-medium"></div>
                </label>
              </div>

              <textarea
                placeholder="Description (optional)"
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                rows="2"
                value={uploadData.description}
                onChange={(e) => setUploadData({...uploadData, description: e.target.value})}
              />

              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700"
                >
                  Upload & Analyze
                </button>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalImaging;
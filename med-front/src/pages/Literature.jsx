import React, { useState, useEffect } from 'react';
import { Search, BookOpen, ExternalLink, Filter, Star, Download } from 'lucide-react';

const Literature = () => {
  const [literature, setLiterature] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState({
    category: 'all',
    year: 'all',
    journal: 'all'
  });

  useEffect(() => {
    fetchLiterature();
  }, []);

  const fetchLiterature = () => {
    // Mock medical literature data
    setLiterature([
      {
        id: 1,
        title: 'Deep Learning for Chest X-ray Analysis: A Comprehensive Review',
        authors: 'Smith, J., Johnson, A., Williams, R.',
        journal: 'Journal of Medical Imaging',
        year: 2024,
        doi: '10.1234/jmi.2024.001',
        pmid: '38123456',
        abstract: 'This comprehensive review examines the current state of deep learning applications in chest X-ray analysis, covering detection of pneumonia, tuberculosis, and other pulmonary conditions. We analyze 150+ studies and provide insights into model performance, clinical validation, and implementation challenges.',
        category: 'radiology',
        impact_factor: 4.2,
        citation_count: 89,
        relevance_score: 0.95,
        keywords: ['deep learning', 'chest x-ray', 'pneumonia detection', 'medical imaging'],
        added_date: '2024-01-15'
      },
      {
        id: 2,
        title: 'AI-Assisted Diagnosis in Emergency Radiology: Clinical Outcomes',
        authors: 'Brown, M., Davis, K., Wilson, L.',
        journal: 'Emergency Radiology',
        year: 2023,
        doi: '10.1234/er.2023.045',
        pmid: '37654321',
        abstract: 'A prospective study evaluating the impact of AI-assisted diagnosis tools in emergency radiology departments. Results show 23% reduction in diagnosis time and 15% improvement in accuracy for critical findings detection.',
        category: 'emergency medicine',
        impact_factor: 3.8,
        citation_count: 156,
        relevance_score: 0.88,
        keywords: ['artificial intelligence', 'emergency radiology', 'diagnosis', 'clinical outcomes'],
        added_date: '2024-01-10'
      },
      {
        id: 3,
        title: 'Automated Segmentation of Pulmonary Nodules in CT Scans',
        authors: 'Lee, S., Chen, X., Rodriguez, P.',
        journal: 'Medical Physics',
        year: 2024,
        doi: '10.1234/mp.2024.012',
        pmid: '38987654',
        abstract: 'Novel approach for automated segmentation of pulmonary nodules using 3D convolutional neural networks. Achieved 94.2% accuracy on validation dataset with significant reduction in false positives compared to existing methods.',
        category: 'medical physics',
        impact_factor: 5.1,
        citation_count: 42,
        relevance_score: 0.82,
        keywords: ['CT scan', 'pulmonary nodules', 'segmentation', '3D CNN'],
        added_date: '2024-01-20'
      }
    ]);
  };

  const searchLiterature = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    
    // Mock search with RAG system
    setTimeout(() => {
      const results = literature.filter(paper => 
        paper.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        paper.abstract.toLowerCase().includes(searchQuery.toLowerCase()) ||
        paper.keywords.some(keyword => 
          keyword.toLowerCase().includes(searchQuery.toLowerCase())
        )
      ).map(paper => ({
        ...paper,
        relevance_score: Math.random() * 0.3 + 0.7 // Mock relevance scoring
      })).sort((a, b) => b.relevance_score - a.relevance_score);
      
      setSearchResults(results);
      setIsSearching(false);
    }, 1500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchLiterature();
    }
  };

  const filteredLiterature = (searchResults.length > 0 ? searchResults : literature).filter(paper => {
    const matchesCategory = filters.category === 'all' || paper.category === filters.category;
    const matchesYear = filters.year === 'all' || paper.year.toString() === filters.year;
    return matchesCategory && matchesYear;
  });

  const getImpactColor = (impact) => {
    if (impact >= 5) return 'text-green-600 bg-green-50';
    if (impact >= 3) return 'text-yellow-600 bg-yellow-50';
    return 'text-gray-600 bg-gray-50';
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Medical Literature</h1>
        <div className="text-sm text-gray-500">
          RAG-Powered Literature Search
        </div>
      </div>

      {/* Search Interface */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex space-x-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search medical literature (e.g., 'chest x-ray pneumonia detection')"
              className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
            />
          </div>
          <button
            onClick={searchLiterature}
            disabled={isSearching}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 disabled:opacity-50"
          >
            {isSearching ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Search className="w-4 h-4" />
            )}
            <span>{isSearching ? 'Searching...' : 'Search'}</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex space-x-4">
          <select
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            value={filters.category}
            onChange={(e) => setFilters({...filters, category: e.target.value})}
          >
            <option value="all">All Categories</option>
            <option value="radiology">Radiology</option>
            <option value="emergency medicine">Emergency Medicine</option>
            <option value="medical physics">Medical Physics</option>
            <option value="pathology">Pathology</option>
          </select>
          
          <select
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            value={filters.year}
            onChange={(e) => setFilters({...filters, year: e.target.value})}
          >
            <option value="all">All Years</option>
            <option value="2024">2024</option>
            <option value="2023">2023</option>
            <option value="2022">2022</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Literature List */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {filteredLiterature.map((paper) => (
              <div
                key={paper.id}
                className={`bg-white rounded-lg shadow-sm border p-6 cursor-pointer hover:shadow-md transition-shadow ${
                  selectedPaper?.id === paper.id ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => setSelectedPaper(paper)}
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-gray-900 flex-1 mr-4">
                    {paper.title}
                  </h3>
                  {paper.relevance_score && (
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Star className="w-4 h-4" />
                      <span>{(paper.relevance_score * 100).toFixed(0)}%</span>
                    </div>
                  )}
                </div>
                
                <div className="text-sm text-gray-600 mb-2">
                  <strong>Authors:</strong> {paper.authors}
                </div>
                
                <div className="text-sm text-gray-600 mb-3">
                  <strong>Journal:</strong> {paper.journal} ({paper.year})
                </div>
                
                <p className="text-gray-700 text-sm mb-4 line-clamp-3">
                  {paper.abstract}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 text-xs rounded-full ${getImpactColor(paper.impact_factor)}`}>
                      IF: {paper.impact_factor}
                    </span>
                    <span className="text-xs text-gray-500">
                      Citations: {paper.citation_count}
                    </span>
                    <span className="text-xs text-gray-500 capitalize">
                      {paper.category}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {paper.doi && (
                      <button className="text-blue-600 hover:text-blue-800 text-xs flex items-center space-x-1">
                        <ExternalLink className="w-3 h-3" />
                        <span>DOI</span>
                      </button>
                    )}
                    {paper.pmid && (
                      <button className="text-green-600 hover:text-green-800 text-xs flex items-center space-x-1">
                        <ExternalLink className="w-3 h-3" />
                        <span>PubMed</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Paper Details */}
        <div className="lg:col-span-1">
          {selectedPaper ? (
            <div className="bg-white rounded-lg shadow-sm border sticky top-6">
              <div className="p-4 border-b">
                <h2 className="text-lg font-semibold">Paper Details</h2>
              </div>
              
              <div className="p-4 space-y-4">
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">{selectedPaper.title}</h3>
                  <p className="text-sm text-gray-600">{selectedPaper.authors}</p>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div><strong>Journal:</strong> {selectedPaper.journal}</div>
                  <div><strong>Year:</strong> {selectedPaper.year}</div>
                  <div><strong>Impact Factor:</strong> {selectedPaper.impact_factor}</div>
                  <div><strong>Citations:</strong> {selectedPaper.citation_count}</div>
                  {selectedPaper.doi && <div><strong>DOI:</strong> {selectedPaper.doi}</div>}
                  {selectedPaper.pmid && <div><strong>PMID:</strong> {selectedPaper.pmid}</div>}
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Abstract</h4>
                  <p className="text-sm text-gray-700">{selectedPaper.abstract}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Keywords</h4>
                  <div className="flex flex-wrap gap-1">
                    {selectedPaper.keywords.map((keyword, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg flex items-center justify-center space-x-2">
                    <Download className="w-4 h-4" />
                    <span>Add to Report</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border h-96 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>Select a paper to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Literature;
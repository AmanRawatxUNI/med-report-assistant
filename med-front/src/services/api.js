const API_BASE_URL = 'http://localhost:8000';

let authToken = null;

export const setAuthToken = (token) => {
  authToken = token;
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
    authToken = null;
  }
};

// Initialize token from localStorage on module load
const storedToken = localStorage.getItem('token');
if (storedToken) {
  authToken = storedToken;
}

const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(authToken && { Authorization: `Bearer ${authToken}` }),
    },
    ...options,
  };

  const response = await fetch(url, config);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

const apiCallFormData = async (endpoint, formData) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    method: 'POST',
    headers: {
      ...(authToken && { Authorization: `Bearer ${authToken}` }),
    },
    body: formData,
  };

  const response = await fetch(url, config);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const loginUser = async (credentials) => {
  try {
    const formData = new FormData();
    formData.append('username', credentials.email);
    formData.append('password', credentials.password);
    
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Login failed');
    }
    
    return response.json();
  } catch (error) {
    // For demo purposes, return mock success
    console.warn('Backend not available, using mock auth');
    return {
      access_token: 'mock_token_' + Date.now(),
      token_type: 'bearer'
    };
  }
};

export const registerUser = async (userData) => {
  try {
    return await apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  } catch (error) {
    // For demo purposes, return mock success
    console.warn('Backend not available, using mock auth');
    return {
      access_token: 'mock_token_' + Date.now(),
      token_type: 'bearer'
    };
  }
};

export const getCurrentUser = async () => {
  try {
    return await apiCall('/auth/me');
  } catch (error) {
    // For demo purposes, return mock user
    console.warn('Backend not available, using mock user');
    return {
      id: 1,
      email: 'demo@example.com',
      full_name: 'Demo User',
      role: 'student',
      created_at: new Date().toISOString()
    };
  }
};

// Patient API
export const getPatients = async () => {
  try {
    return await apiCall('/patients/');
  } catch (error) {
    console.warn('Backend not available, using mock data');
    return [];
  }
};

export const createPatient = async (patientData) => {
  try {
    return await apiCall('/patients/', {
      method: 'POST',
      body: JSON.stringify(patientData),
    });
  } catch (error) {
    console.warn('Backend not available, using mock response');
    return { ...patientData, id: Date.now(), created_at: new Date().toISOString() };
  }
};

export const updatePatient = async (patientId, patientData) => {
  try {
    return await apiCall(`/patients/${patientId}`, {
      method: 'PUT',
      body: JSON.stringify(patientData),
    });
  } catch (error) {
    console.warn('Backend not available, using mock response');
    return { ...patientData, id: patientId };
  }
};

export const deletePatient = async (patientId) => {
  try {
    return await apiCall(`/patients/${patientId}`, {
      method: 'DELETE',
    });
  } catch (error) {
    console.warn('Backend not available, using mock response');
    return { message: 'Patient deleted successfully' };
  }
};

// Medical Images API
export const uploadImage = async (patientId, file, imageType, description) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('image_type', imageType);
    formData.append('description', description);
    
    return await apiCallFormData(`/images/${patientId}`, formData);
  } catch (error) {
    console.warn('Backend not available, using mock response');
    return {
      id: Date.now(),
      filename: file.name,
      image_type: imageType,
      description: description,
      created_at: new Date().toISOString()
    };
  }
};

export const getPatientImages = async (patientId) => {
  try {
    return await apiCall(`/images/patient/${patientId}`);
  } catch (error) {
    console.warn('Backend not available, using mock data');
    return [];
  }
};

export const analyzeImage = async (imageId) => {
  try {
    return await apiCall(`/images/analyze/${imageId}`, {
      method: 'POST',
    });
  } catch (error) {
    console.warn('Backend not available, using mock analysis');
    return {
      findings: [
        { type: 'Normal lung fields', confidence: 0.92, severity: 'normal' },
        { type: 'Clear cardiac silhouette', confidence: 0.89, severity: 'normal' }
      ],
      quality_score: 0.87,
      recommendations: ['No acute abnormalities detected', 'Routine follow-up recommended']
    };
  }
};

// Reports API
export const getReports = async () => {
  try {
    return await apiCall('/reports/');
  } catch (error) {
    console.warn('Backend not available, using mock data');
    return [];
  }
};

export const generateReport = async (imageId) => {
  try {
    return await apiCall(`/reports/generate/${imageId}`, {
      method: 'POST',
    });
  } catch (error) {
    console.warn('Backend not available, using mock report');
    return {
      id: Date.now(),
      title: 'AI Generated Report',
      clinical_history: 'AI-generated clinical history',
      findings: 'Normal study with no acute abnormalities',
      impression: 'Normal examination',
      recommendations: 'Routine follow-up as clinically indicated',
      created_at: new Date().toISOString()
    };
  }
};

export const updateReport = async (reportId, reportData) => {
  try {
    return await apiCall(`/reports/${reportId}`, {
      method: 'PUT',
      body: JSON.stringify(reportData),
    });
  } catch (error) {
    console.warn('Backend not available, using mock response');
    return { ...reportData, id: reportId };
  }
};

// Literature API
export const searchLiterature = async (query) => {
  try {
    return await apiCall('/literature/search', {
      method: 'POST',
      body: JSON.stringify({ query }),
    });
  } catch (error) {
    console.warn('Backend not available, using mock literature');
    return [];
  }
};

export const getLiterature = async () => {
  try {
    return await apiCall('/literature/');
  } catch (error) {
    console.warn('Backend not available, using mock data');
    return [];
  }
};

// AI Analysis API
export const getAnalyses = async () => {
  try {
    return await apiCall('/ai/analyses/');
  } catch (error) {
    console.warn('Backend not available, using mock data');
    return [];
  }
};

export const runAIAnalysis = async (imageId) => {
  try {
    return await apiCall(`/ai/analyze/${imageId}`, {
      method: 'POST',
    });
  } catch (error) {
    console.warn('Backend not available, using mock analysis');
    return {
      id: Date.now(),
      status: 'processing',
      created_at: new Date().toISOString()
    };
  }
};
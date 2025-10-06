# Medical Imaging AI Assistant 🏥🤖

A comprehensive AI-powered medical imaging analysis platform built with React, FastAPI, and advanced machine learning models. This system provides automated medical image analysis, report generation, and collaborative healthcare decision-making tools.

## 🌟 Features

### 🔬 AI-Powered Analysis
- **GPT-4V Integration** - Advanced computer vision for medical image interpretation
- **Multi-Modal Support** - X-rays, CT scans, MRI, ultrasound, and DICOM files
- **Real-time Processing** - Instant analysis with confidence scoring
- **Quality Assessment** - Automated image quality metrics and recommendations

### 👥 Patient Management
- Complete patient records with medical history
- Image upload and organization by patient
- Search and filter capabilities
- CRUD operations with role-based access

### 📊 Analytics Dashboard
- Real-time system statistics and metrics
- AI analysis performance tracking
- Usage analytics and reporting
- Interactive data visualizations

### 🎨 Modern UI/UX
- **Glassmorphism Design** - Professional medical-themed interface
- **Dark/Light Mode** - Persistent theme switching
- **Responsive Layout** - Mobile-first design approach
- **Smooth Animations** - Enhanced user experience

### 🔐 Security & Authentication
- **OAuth Integration** - Google and GitHub login support
- **Role-Based Access** - Student, Instructor, Admin roles
- **JWT Authentication** - Secure session management
- **Data Encryption** - HIPAA-compliant security measures

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.9+
- PostgreSQL
- Docker (optional)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/amanrawatxuni/med-report-assistant.git
cd med-report-assistant
```

2. **Backend Setup**
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Configure your environment variables
python -m uvicorn app.main:app --reload
```

3. **Frontend Setup**
```bash
cd med-front
npm install
npm start
```

4. **Docker Setup (Alternative)**
```bash
docker-compose up --build
```

### Environment Variables

Create `.env` files in both backend and frontend directories:

**Backend (.env)**
```env
DATABASE_URL=postgresql://user:password@localhost/medicalai
SECRET_KEY=your-secret-key
OPENAI_API_KEY=your-openai-key
GOOGLE_CLIENT_ID=your-google-client-id
GITHUB_CLIENT_ID=your-github-client-id
```

**Frontend (.env)**
```env
REACT_APP_API_URL=http://localhost:8000
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id
```

## 🏗️ Architecture

### Backend Stack
- **FastAPI** - High-performance Python web framework
- **PostgreSQL** - Robust relational database
- **SQLAlchemy** - ORM for database operations
- **OpenAI GPT-4V** - AI image analysis
- **JWT** - Authentication and authorization

### Frontend Stack
- **React 18** - Modern UI library with hooks
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls

### AI/ML Components
- **Computer Vision** - Medical image processing
- **Natural Language Processing** - Report generation
- **RAG System** - Literature-backed recommendations
- **Segmentation Algorithms** - Anatomical structure detection

## 📱 Screenshots

### Dashboard
![Dashboard](https://via.placeholder.com/800x400?text=Dashboard+Screenshot)

### Medical Imaging
![Medical Imaging](https://via.placeholder.com/800x400?text=Medical+Imaging+Interface)

### AI Analysis
![AI Analysis](https://via.placeholder.com/800x400?text=AI+Analysis+Results)

## 🔧 API Endpoints

### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `GET /oauth/google` - Google OAuth
- `GET /oauth/github` - GitHub OAuth

### Patients
- `GET /patients` - List patients
- `POST /patients` - Create patient
- `PUT /patients/{id}` - Update patient
- `DELETE /patients/{id}` - Delete patient

### Medical Images
- `POST /images/upload` - Upload medical image
- `GET /images/{id}` - Get image details
- `POST /images/{id}/analyze` - Run AI analysis

### Reports
- `GET /reports` - List reports
- `POST /reports/generate` - Generate new report
- `GET /reports/{id}` - Get report details

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest tests/ -v
```

### Frontend Tests
```bash
cd med-front
npm test
```

## 📦 Deployment

### Production Build
```bash
# Frontend
cd med-front
npm run build

# Backend
cd backend
pip install gunicorn
gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker
```

### Docker Deployment
```bash
docker-compose -f docker-compose.prod.yml up --build
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Developer

**Aman Rawat**
- GitHub: [@amanrawatxuni](https://github.com/amanrawatxuni)
- LinkedIn: [Aman Rawat](https://linkedin.com/in/amanrawat2004)

## 🙏 Acknowledgments

- OpenAI for GPT-4V API
- Medical imaging datasets for training
- Healthcare professionals for domain expertise
- Open source community for tools and libraries

## 📞 Support

For support, email amanrawatxuni@gmail.com or create an issue on GitHub.

---

⭐ **Star this repository if you found it helpful!**

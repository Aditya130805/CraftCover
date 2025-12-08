# CraftCover

AI-powered cover letter generator that creates tailored, professional cover letters in seconds.

## 🚀 Features

- **AI-Powered Generation**: Generate personalized cover letters using OpenAI
- **Resume Integration**: Upload your resume as PDF or paste as text
- **Example Templates**: Provide example cover letters to guide the AI's writing style
- **User Profiles**: Save your personal information and professional links
- **Job-Specific**: Tailor cover letters to specific job descriptions
- **Modern UI**: Beautiful, responsive interface built with Next.js and Tailwind CSS

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **PostgreSQL** - Database
- **SQLAlchemy** - ORM
- **OpenAI API** - AI cover letter generation
- **PyPDF2** - PDF parsing
- **JWT** - Authentication

### Frontend
- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations

## 📋 Prerequisites

- Python 3.8+
- Node.js 18+
- PostgreSQL database
- OpenAI API key

## 🔧 Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd CraftCover
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create a .env file
touch .env
```

Add the following to `backend/.env`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/craftcover
OPENAI_API_KEY=your_openai_api_key_here
SECRET_KEY=your_secret_key_here
```

### 3. Database Setup

Create a PostgreSQL database:
```bash
createdb craftcover
```

Or using psql:
```sql
CREATE DATABASE craftcover;
```

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create a .env.local file (optional, for environment-specific configs)
touch .env.local
```

### 5. Run the Application

**Backend:**
```bash
cd backend
source venv/bin/activate  # On Windows: venv\Scripts\activate
uvicorn main:app --reload
```

Or use the provided script:
```bash
cd backend
./run_backend.sh
```

The backend will run on `http://localhost:8000`

**Frontend:**
```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:3000`

## 📁 Project Structure

```
CraftCover/
├── backend/
│   ├── main.py           # FastAPI application
│   ├── auth.py           # Authentication utilities
│   ├── database.py       # Database configuration
│   ├── models.py         # SQLAlchemy models
│   ├── requirements.txt  # Python dependencies
│   └── run_backend.sh    # Backend startup script
├── frontend/
│   ├── app/
│   │   ├── page.tsx      # Landing page
│   │   ├── login/        # Login page
│   │   ├── signup/       # Signup page
│   │   └── generate/     # Main application page
│   ├── package.json      # Node dependencies
│   └── tsconfig.json     # TypeScript config
└── README.md
```

## 🔐 Authentication

The application uses JWT-based authentication. Users can:
- Sign up with name, email, and password
- Log in with email and password
- Access protected routes with JWT tokens

## 📝 Usage

1. **Sign Up / Log In**: Create an account or log in to your existing account
2. **Complete Profile**: Add your personal information and professional links
3. **Upload Resume**: Upload your resume as PDF or paste as text
4. **Add Example Cover Letter** (optional): Upload or paste an example to guide the AI style
5. **Enter Job Description**: Paste the job description you're applying for
6. **Add Extra Notes** (optional): Include any specific points to highlight
7. **Generate**: Click the generate button to create your personalized cover letter

## 🌐 API Endpoints

### Authentication
- `POST /auth/signup` - Create new user account
- `POST /auth/login` - Login and get JWT token
- `GET /auth/me` - Get current user info

### Profile
- `GET /user-profile` - Get user profile
- `POST /user-profile` - Update user profile

### Resume & Cover Letters
- `GET /resume` - Get resume content
- `POST /resume/text` - Save resume as text
- `POST /resume/pdf` - Upload resume PDF
- `GET /ideal-cover-letter` - Get example cover letter
- `POST /ideal-cover-letter/text` - Save example as text
- `POST /ideal-cover-letter/pdf` - Upload example PDF

### Generation
- `POST /generate-cover-letter` - Generate cover letter

## 🎨 Features in Detail

### Profile Management
- Store personal information (name, email, phone)
- Save professional links (LinkedIn, GitHub, Portfolio)
- Profile completion tracking

### Resume Handling
- PDF upload and text extraction
- Text-based resume input
- Auto-save functionality

### AI Generation
- Context-aware cover letter generation
- Incorporates resume, job description, and user profile
- Customizable with example cover letters and notes

## 🔒 Environment Variables

### Backend (.env)
- `DATABASE_URL` - PostgreSQL connection string
- `OPENAI_API_KEY` - Your OpenAI API key
- `SECRET_KEY` - Secret key for JWT token signing

## 📄 License

This project is private and proprietary.

## 👤 Author

Built by Aditya

## 🙏 Acknowledgments

- OpenAI for the GPT API
- FastAPI and Next.js communities


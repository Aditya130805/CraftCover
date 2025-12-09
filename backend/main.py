import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, UploadFile, File, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from PyPDF2 import PdfReader
from openai import OpenAI
from dotenv import load_dotenv
from sqlalchemy.orm import Session
import io

from database import engine, get_db, Base
from models import User, UserProfile, Resume, IdealCoverLetter
from auth import (
    get_password_hash, 
    verify_password, 
    create_access_token, 
    get_current_user
)

load_dotenv()

# Create database tables (with error handling)
try:
    Base.metadata.create_all(bind=engine)
except Exception as e:
    print(f"Warning: Could not create database tables: {e}")

# CORS for frontend
allowed_origins_str = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000")
# Split by comma and strip whitespace from each origin
allowed_origins = [origin.strip() for origin in allowed_origins_str.split(",") if origin.strip()]
print(f"CORS allowed origins: {allowed_origins}")  # Debug log

# Lifespan event handler (replaces deprecated on_event)
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    port = os.getenv("PORT", "8000")
    print(f"🚀 Server starting on port {port}")
    print(f"📊 Database URL configured: {'Yes' if os.getenv('DATABASE_URL') else 'No'}")
    print(f"🔑 OpenAI API Key configured: {'Yes' if os.getenv('OPENAI_API_KEY') else 'No'}")
    print(f"🌐 CORS origins: {allowed_origins}")
    yield
    # Shutdown (if needed in the future)

app = FastAPI(title="CraftCover API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize OpenAI client (will fail at runtime if key is missing, but won't crash startup)
openai_api_key = os.getenv("OPENAI_API_KEY")
if openai_api_key:
    client = OpenAI(api_key=openai_api_key)
else:
    print("Warning: OPENAI_API_KEY not set. OpenAI features will not work.")
    client = None


# Pydantic Models
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: dict


class UserResponse(BaseModel):
    id: int
    name: str
    email: str


class ContentText(BaseModel):
    content: str


class JobDescription(BaseModel):
    job_description: str
    extra_notes: str = ""


class UserProfileUpdate(BaseModel):
    full_name: str
    email: str
    phone: str
    linkedin_url: str
    github_url: str
    portfolio_url: str
    pdf_filename: str = ""


class PDFFilenameUpdate(BaseModel):
    pdf_filename: str


class GeneratedCoverLetter(BaseModel):
    cover_letter: str


# Auth Endpoints
@app.post("/auth/register", response_model=TokenResponse)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user."""
    # Check if user exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    hashed_password = get_password_hash(user_data.password)
    user = User(
        name=user_data.name,
        email=user_data.email,
        hashed_password=hashed_password
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Create empty profile, resume, and ideal cover letter for the user
    profile = UserProfile(user_id=user.id, full_name=user_data.name, email=user_data.email)
    resume = Resume(user_id=user.id, content="")
    ideal_letter = IdealCoverLetter(user_id=user.id, content="")
    
    db.add(profile)
    db.add(resume)
    db.add(ideal_letter)
    db.commit()
    
    # Create token
    access_token = create_access_token(data={"sub": user.id})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {"id": user.id, "name": user.name, "email": user.email}
    }


@app.post("/auth/login", response_model=TokenResponse)
def login(user_data: UserLogin, db: Session = Depends(get_db)):
    """Login user."""
    user = db.query(User).filter(User.email == user_data.email).first()
    if not user or not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token(data={"sub": user.id})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {"id": user.id, "name": user.name, "email": user.email}
    }


@app.get("/auth/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    """Get current user info."""
    return {"id": current_user.id, "name": current_user.name, "email": current_user.email}


# Profile Endpoints
@app.get("/user-profile")
def get_user_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get the user's profile."""
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        return {
            "full_name": "",
            "email": "",
            "phone": "",
            "linkedin_url": "",
            "github_url": "",
            "portfolio_url": "",
            "pdf_filename": ""
        }
    return {
        "full_name": profile.full_name or "",
        "email": profile.email or "",
        "phone": profile.phone or "",
        "linkedin_url": profile.linkedin_url or "",
        "github_url": profile.github_url or "",
        "portfolio_url": profile.portfolio_url or "",
        "pdf_filename": profile.pdf_filename or ""
    }


@app.post("/user-profile")
def save_user_profile(
    data: UserProfileUpdate, 
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Save user profile information."""
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)
    
    profile.full_name = data.full_name
    profile.email = data.email
    profile.phone = data.phone
    profile.linkedin_url = data.linkedin_url
    profile.github_url = data.github_url
    profile.portfolio_url = data.portfolio_url
    profile.pdf_filename = data.pdf_filename
    
    db.commit()
    
    return {"message": "Profile saved successfully", "profile": {
        "full_name": profile.full_name,
        "email": profile.email,
        "phone": profile.phone,
        "linkedin_url": profile.linkedin_url,
        "github_url": profile.github_url,
        "portfolio_url": profile.portfolio_url,
        "pdf_filename": profile.pdf_filename
    }}


@app.post("/user-profile/pdf-filename")
def save_pdf_filename(
    data: PDFFilenameUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Save the user's preferred PDF filename."""
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)
    
    profile.pdf_filename = data.pdf_filename
    db.commit()
    
    return {"message": "PDF filename saved successfully", "pdf_filename": profile.pdf_filename}


# Resume Endpoints
@app.get("/resume")
def get_resume(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get the user's resume."""
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
    return {"content": resume.content if resume else ""}


@app.post("/resume/text")
def save_resume_text(
    data: ContentText, 
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Save resume from text input."""
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
    
    if not resume:
        resume = Resume(user_id=current_user.id)
        db.add(resume)
    
    resume.content = data.content
    db.commit()
    
    return {"message": "Resume saved successfully", "content": data.content}


@app.post("/resume/pdf")
async def save_resume_pdf(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Extract text from PDF and save as resume."""
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="File must be a PDF")
    
    try:
        contents = await file.read()
        pdf_reader = PdfReader(io.BytesIO(contents))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() or ""
        
        resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
        if not resume:
            resume = Resume(user_id=current_user.id)
            db.add(resume)
        
        resume.content = text.strip()
        db.commit()
        
        return {"message": "Resume PDF processed successfully", "content": text.strip()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing PDF: {str(e)}")


# Ideal Cover Letter Endpoints
@app.get("/ideal-cover-letter")
def get_ideal_cover_letter(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get the user's ideal cover letter."""
    letter = db.query(IdealCoverLetter).filter(IdealCoverLetter.user_id == current_user.id).first()
    return {"content": letter.content if letter else ""}


@app.post("/ideal-cover-letter/text")
def save_ideal_cover_letter_text(
    data: ContentText, 
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Save ideal cover letter from text input."""
    letter = db.query(IdealCoverLetter).filter(IdealCoverLetter.user_id == current_user.id).first()
    
    if not letter:
        letter = IdealCoverLetter(user_id=current_user.id)
        db.add(letter)
    
    letter.content = data.content
    db.commit()
    
    return {"message": "Ideal cover letter saved successfully", "content": data.content}


@app.post("/ideal-cover-letter/pdf")
async def save_ideal_cover_letter_pdf(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Extract text from PDF and save as ideal cover letter."""
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="File must be a PDF")
    
    try:
        contents = await file.read()
        pdf_reader = PdfReader(io.BytesIO(contents))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() or ""
        
        letter = db.query(IdealCoverLetter).filter(IdealCoverLetter.user_id == current_user.id).first()
        if not letter:
            letter = IdealCoverLetter(user_id=current_user.id)
            db.add(letter)
        
        letter.content = text.strip()
        db.commit()
        
        return {"message": "PDF processed successfully", "content": text.strip()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing PDF: {str(e)}")


# Generate Cover Letter
@app.post("/generate-cover-letter", response_model=GeneratedCoverLetter)
def generate_cover_letter(
    data: JobDescription, 
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate a cover letter based on the job description, resume, and ideal cover letter."""
    # Get user's data from database
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
    ideal_letter = db.query(IdealCoverLetter).filter(IdealCoverLetter.user_id == current_user.id).first()
    
    # Ideal cover letter is optional but recommended
    has_ideal_letter = ideal_letter and ideal_letter.content and ideal_letter.content.strip()
    
    if not profile or not profile.full_name:
        raise HTTPException(
            status_code=400,
            detail="No user profile saved. Please enter your profile information first."
        )
    
    if not data.job_description.strip():
        raise HTTPException(status_code=400, detail="Job description cannot be empty")
    
    # Build extra notes section if provided
    extra_notes_section = ""
    if data.extra_notes and data.extra_notes.strip():
        extra_notes_section = f"""
    EXTRA NOTES/INSTRUCTIONS:
    {data.extra_notes}
    """
    
    resume_content = resume.content if resume else ""
    
    # Build ideal cover letter section if available
    ideal_letter_section = ""
    if has_ideal_letter:
        ideal_letter_section = f"""
    IDEAL COVER LETTER (IMPORTANT: write it similar to this):
    {ideal_letter.content}
    """
    
    # Adjust prompt based on whether ideal cover letter is provided
    if has_ideal_letter:
        style_instruction = """Write it similar to the ideal cover letter. Match the tone, style, and flow! Of course, don't write anything too distant!"""
    else:
        style_instruction = """Be creative and experimental! Try different approaches, tones, and writing styles. Generate a unique and compelling cover letter that stands out. Vary your approach - you can be more conversational, more formal, more storytelling-focused, or more direct. Experiment with different opening hooks and closing statements. Remember though that this is still a cover letter."""
    
    prompt = f"""

    PERSONAL INFO:
    Name: {profile.full_name}
    Email: {profile.email}
    Phone: {profile.phone}
    LinkedIn: {profile.linkedin_url}
    GitHub: {profile.github_url}
    Portfolio: {profile.portfolio_url}

    RESUME:
    {resume_content}

    {ideal_letter_section}

    JOB DESCRIPTION:
    {data.job_description}

    Extra Notes (make sure to follow them! no matter what!):
    {extra_notes_section}
    
    """

    system_prompt = f"""
        Write a cover letter for the job that will be given below. {style_instruction} Do not use em dashes. Use the flat apostrophe unicode, not the stylized one. Start directly with "Dear [Hiring Manager]" or "Dear Hiring Team" or "Dear ___" - do not include name, contact information, or date as these are added programmatically. Begin with the greeting and go straight into the body of the letter.
        
        IMPORTANT: Do not copy or regurgitate text directly from the resume. Use the resume as a reference for qualifications and experience, but always rephrase and present the information in a fresh, original way. Vary your sentence structure, word choice, and phrasing. The cover letter should complement the resume, not repeat it verbatim. Show skills and experiences through different descriptions and perspectives.

        The cover letter shouldn't feel like a repeat of the resume!
    """

    if not client:
        raise HTTPException(status_code=500, detail="OpenAI API key not configured")

    try:
        response = client.chat.completions.create(
            model="gpt-5-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            temperature=1
        )
        
        generated_text = response.choices[0].message.content.strip()
        return GeneratedCoverLetter(cover_letter=generated_text)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating cover letter: {str(e)}")


@app.get("/")
def read_root():
    return {"message": "CraftCover API"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

# CraftCover

Writes a cover letter for a job from your resume, the job description and an example letter in your own voice.

![The CraftCover editor: resume, example letter and job description on the left, the finished letter on the right](docs/generate.png)

## How it works

1. You sign up and save your profile, your resume (PDF or text) and, if you like, a cover letter you're happy with.
2. For each job, you paste the description and any extra notes.
3. The backend builds one prompt from all of it and asks OpenAI for the letter. If you gave an example, it matches that tone. If not, it tries a different style each time.
4. You edit the result and download it as a PDF.

## Built with

- **Backend:** Python, FastAPI, SQLAlchemy, PostgreSQL, the OpenAI API
- **Frontend:** TypeScript, Next.js, Tailwind CSS

## Run it

You need Python 3.8+, Node.js 20+, PostgreSQL and an OpenAI API key.

```sh
createdb craftcover

cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env      # then fill in your key, database URL and SECRET_KEY
uvicorn main:app --reload
```

```sh
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

## Status

A personal project. It isn't hosted at the moment, so run it locally to try it.

# **App Name**: NoteX AI Study Buddy

## Core Features:

- Note Upload & Import: Upload notes in PDF, DOCX, or TXT formats. Import Google Docs via public shareable links.
- Document Embedding: Extract text from uploaded documents and store embeddings in ChromaDB for semantic search.
- AI Chat Interface: A chat interface enabling users to ask questions based on uploaded notes.
- Contextual AI Answers: Utilize RAG to retrieve relevant context from the vector database and use it to provide answers. When needed, use the LLM as a tool to incorporate the information.
- Local LLM Fallback: If the answer is not found in the uploaded notes, fallback to a local LLM (Llama 3 or Mistral via Ollama) to generate a response.
- Email + OTP Authentication: Implement user signup and login using email verification with OTP (One-Time Password) sent via Gmail SMTP. Allow temporary guest mode.
- Chat History and Export: Enable users to save chat history (if logged in), toggle temporary chats, download chats as PDFs, and share chats via the Web Share API.

## Style Guidelines:

- Primary color: Deep blue (#293B5F), evoking intelligence and focus.
- Background color: Off-white (#F0F4EF), providing a clean and comfortable reading experience.
- Accent color: Light blue (#54BAB9), used for interactive elements and highlights, to guide the user.
- Headline font: 'Space Grotesk', a sans-serif, for a modern, techy, and scientific feel. Body text: 'Inter', sans-serif, a clean neutral font, for legibility and ease of reading.
- Code font: 'Source Code Pro' for displaying code snippets.
- Use simple, clear icons from Heroicons to represent actions and file types.
- Modern, minimal design inspired by ChatGPT. Use a dark/light mode toggle for user preference and ensure the design is fully responsive for desktop and mobile.
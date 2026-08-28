import React, { useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import {
  Canvas,
  useFrame
} from "@react-three/fiber";

import {
  Float,
  Environment,
  Stars,
  MeshTransmissionMaterial
} from "@react-three/drei";

import {
  ArrowUpRight,
  BrainCircuit,
  Bot,
  Check,
  ChevronRight,
  Database,
  FileText,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
  Zap
} from "lucide-react";

import "./style.css";


/* =========================================================
   3D NEURAL ORB
========================================================= */

function NeuralOrb() {

  const group = useRef();

  useFrame((state, delta) => {

    if (group.current) {

      group.current.rotation.y += delta * 0.18;

      group.current.rotation.x =
        Math.sin(state.clock.elapsedTime * 0.3) * 0.12;

    }

  });

  return (

    <group ref={group}>

      <Float
        speed={1.5}
        rotationIntensity={0.4}
        floatIntensity={0.8}
      >

        {/* Main transparent 3D object */}

        <mesh>

          <icosahedronGeometry
            args={[1.65, 3]}
          />

          <MeshTransmissionMaterial

            backside

            samples={6}

            thickness={0.8}

            chromaticAberration={0.08}

            anisotropy={0.25}

            distortion={0.15}

            distortionScale={0.25}

            temporalDistortion={0.05}

            transmission={1}

            roughness={0.08}

            color="#7667ff"

          />

        </mesh>


        {/* Wireframe layer */}

        <mesh scale={1.04}>

          <icosahedronGeometry
            args={[1.65, 3]}
          />

          <meshBasicMaterial
            color="#8a7cff"
            wireframe
            transparent
            opacity={0.22}
          />

        </mesh>


        {/* Inner core */}

        <mesh scale={0.45}>

          <sphereGeometry
            args={[1, 32, 32]}
          />

          <meshBasicMaterial
            color="#35d9ff"
            transparent
            opacity={0.15}
          />

        </mesh>

      </Float>

    </group>

  );
}


/* =========================================================
   3D HERO SCENE
========================================================= */

function HeroScene() {

  return (
    <div className="hero-scene">

      <Canvas
        camera={{
          position: [0, 0, 6.5],
          fov: 42
        }}

        dpr={[1, 1.5]}

        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance"
        }}
      >

        <ambientLight
          intensity={1.2}
        />

        <pointLight
          position={[4, 4, 5]}
          intensity={2}
          color="#8c7cff"
        />

        <pointLight
          position={[-4, -2, 3]}
          intensity={1.4}
          color="#27d8ff"
        />

        <Stars
          radius={45}
          depth={25}
          count={1400}
          factor={1.5}
          saturation={0}
          fade
          speed={0.4}
        />

        <NeuralOrb />

      </Canvas>

      <div className="orb-glow"></div>

    </div>
  );
}


/* =========================================================
   DOCUMENT DATA
========================================================= */

const documents = [

  {
    name: "Research Paper.pdf",
    meta: "24 pages • 4.8 MB",
    icon: "📄"
  },

  {
    name: "Project Report.docx",
    meta: "18 pages • 2.1 MB",
    icon: "📝"
  },

  {
    name: "Business Proposal.pdf",
    meta: "12 pages • 1.7 MB",
    icon: "📊"
  },

  {
    name: "Meeting Notes.txt",
    meta: "8 pages • 540 KB",
    icon: "📃"
  }

];


/* =========================================================
   MAIN APPLICATION
========================================================= */

function App() {

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [uploaded, setUploaded] =
    useState(false);

  const [uploading, setUploading] =
    useState(false);

  const [documentId, setDocumentId] =
  useState(null);

  const [documents, setDocuments] = useState([]);

  const [question, setQuestion] =
    useState("");

  const [messages, setMessages] =
    useState([

      {
        role: "ai",

        text:
          "Hello! I'm DocuMind AI. Upload a document and ask me anything about it. I'll understand the document context and provide a clear answer."
      }

    ]);

/* =================================
   UPLOAD DOCUMENT
================================= */

const uploadDocument = async (file) => {

  const askQuestion = async () => {

  if (!question.trim()) {
    return;
  }

  if (!documentId) {

    setMessages(previous => [

      ...previous,

      {
        role: "ai",
        text: "Please upload a document first."
      }

    ]);

    return;
  }


  const userQuestion =
    question.trim();


  setQuestion("");


  setMessages(previous => [

    ...previous,

    {
      role: "user",
      text: userQuestion
    }

  ]);


  try {

    const response =
      await fetch(
        "http://localhost:5000/api/chat/ask",
        {

          method: "POST",

          headers: {
            "Content-Type":
              "application/json"
          },

          body: JSON.stringify({

            documentId:

              documentId,

            question:

              userQuestion

          })

        }
      );


    const data =
      await response.json();


    if (!response.ok) {

      throw new Error(
        data.message ||
        "Question failed"
      );

    }


    setMessages(previous => [

      ...previous,

      {

        role: "ai",

        text: data.answer,

        sources:
          data.sources || []

      }

    ]);

  }

  catch (error) {

    console.error(error);


    setMessages(previous => [

      ...previous,

      {

        role: "ai",

        text:
          "I couldn't answer that question. Please try again."

      }

    ]);

  }

};

  if (!file) {
    return;
  }

  setUploading(true);

  // setDocuments(previous => [

  // {
  //   id: data.document.id,

  //   name: data.document.filename,

  //   filename: data.document.filename,

  //   pages: data.document.pages,

  //   size: data.document.size,

  //   chunks: data.document.chunks

  // },

  // ...previous

// ]);

  const formData = new FormData();

  formData.append(
    "document",
    file
  );

  try {

    const token = localStorage.getItem("token");

const response = await fetch(
  "http://localhost:5000/api/documents/upload",
  {
    method: "POST",

    headers: {
      Authorization: `Bearer ${token}`
    },

    body: formData
  }
);

    const data =
      await response.json();

    if (!response.ok) {

      throw new Error(
        data.message ||
        "Upload failed"
      );

    }

    setDocumentId(
      data.document.id
    );

    setUploaded(true);

    setDocuments(previous => [

  {
    id: data.document.id,

    name: data.document.filename,

    filename: data.document.filename,

    pages: data.document.pages,

    size: data.document.size,

    chunks: data.document.chunks
  },

  ...previous

]);

    setMessages(
      previous => [

        ...previous,

        {
          role: "ai",

          text:
            `${data.document.filename} has been processed successfully. You can now ask questions about it.`
        }

      ]
    );

  }

  catch (error) {

    console.error(
      error
    );

    setMessages(
      previous => [

        ...previous,

        {
          role: "ai",

          text:
            "I couldn't process that document. Please try again."
        }

      ]
    );

  }

  finally {

    setUploading(false);

  }

};


  /* =====================================================
     ASK AI DEMO
  ===================================================== */

  const askQuestion = async () => {

  if (!question.trim()) {
    return;
  }


  if (!documentId) {

    setMessages(
      previous => [

        ...previous,

        {

          role: "ai",

          text:
            "Please upload a document before asking a question."

        }

      ]
    );

    return;

  }


  const currentQuestion =
    question.trim();


  setMessages(
    previous => [

      ...previous,

      {

        role: "user",

        text:
          currentQuestion

      }

    ]
  );


  setQuestion("");


  try {

    const response =
      await fetch(
        "http://localhost:5000/api/chat/ask",
        {

          method: "POST",

          headers: {

            "Content-Type":
              "application/json"

          },

          body: JSON.stringify({

            documentId,

            question:
              currentQuestion

          })

        }
      );


    const data =
      await response.json();


    if (!response.ok) {

      throw new Error(
        data.message ||
        "AI request failed"
      );

    }


    setMessages(
      previous => [

        ...previous,

        {

          role: "ai",

          text:
            data.answer

        }

      ]
    );


  }

  catch (error) {

    console.error(
      error
    );


    setMessages(
      previous => [

        ...previous,

        {

          role: "ai",

          text:
            "I couldn't connect to the AI service. Please check that the backend is running."

        }

      ]
    );

  }

};

  /* =====================================================
     SUGGESTED QUESTION
  ===================================================== */

  const useSuggestion = (text) => {

    setQuestion(text);

  };


  return (

    <div className="app">


      {/* BACKGROUND */}

      <div className="noise"></div>

      <div className="ambient ambient-a"></div>

      <div className="ambient ambient-b"></div>


      {/* =================================================
          NAVBAR
      ================================================= */}

      <header className="topbar">

        <div className="brand">

          <div className="brand-mark">

            <BrainCircuit size={21} />

          </div>


          <div>

            <div className="brand-name">

              DOCUMIND
              <span>AI</span>

            </div>

            <div className="brand-sub">

              DOCUMENT INTELLIGENCE

            </div>

          </div>

        </div>


        <nav
          className={
            mobileOpen
              ? "nav open"
              : "nav"
          }
        >

          <a
            href="#workspace"
            className="active"
          >
            Workspace
          </a>

          <a href="#features">
            Features
          </a>

          <a href="#how">
            How it works
          </a>

        </nav>


        <div className="top-actions">

          <button
            className="icon-btn mobile-menu"
            onClick={() =>
              setMobileOpen(!mobileOpen)
            }
          >

            {mobileOpen
              ? <X size={20} />
              : <Menu size={20} />
            }

          </button>


          <button className="ghost-btn">

            <ShieldCheck size={16} />

            Secure

          </button>


          <button className="avatar">

            SK

          </button>

        </div>

      </header>


      {/* =================================================
          HERO
      ================================================= */}

      <main>

        <section
          className="hero"
          id="workspace"
        >

          <div className="hero-copy">

            <div className="eyebrow">

              <span className="pulse"></span>

              AI-POWERED DOCUMENT ANSWERING

            </div>


            <h1>

              Turn documents into

              <br />

              <span>
                conversations.
              </span>

            </h1>


            <p className="hero-text">

              Upload your files, ask natural-language
              questions and get grounded answers in
              seconds.

            </p>


            <div className="hero-buttons">

              <button
                className="primary-btn"

                onClick={() =>
                  document
                    .getElementById("fileInput")
                    .click()
                }
              >

                <Upload size={18} />

                Upload document

                <ArrowUpRight size={17} />

              </button>


              <button

                className="secondary-btn"

                onClick={() =>
                  document
                    .getElementById("chat")
                    .scrollIntoView({
                      behavior: "smooth"
                    })
                }

              >

                <MessageSquare size={17} />

                Try AI chat

              </button>

            </div>


            <div className="trust-row">

              <span>

                <Check size={15} />

                Context-aware

              </span>


              <span>

                <Check size={15} />

                Source grounded

              </span>


              <span>

                <Check size={15} />

                Fast answers

              </span>

            </div>

          </div>


          <HeroScene />

        </section>


        {/* =================================================
            WORKSPACE
        ================================================= */}

        <section className="workspace-grid">


          {/* DOCUMENT SIDEBAR */}

          <aside className="panel docs-panel">

            <div className="panel-head">

              <div>

                <div className="panel-kicker">

                  YOUR LIBRARY

                </div>

                <h3>
                  Documents
                </h3>

              </div>


              <button
                className="small-add"

                onClick={() =>
                  document
                    .getElementById("fileInput")
                    .click()
                }
              >

                <Plus size={17} />

              </button>

            </div>


            <div className="search">

              <Search size={16} />

              <input
                placeholder="Search documents..."
              />

            </div>


            <div className="doc-list">

              {documents.map(
                (doc, index) => (

                  <button
                    className={
                      index === 0
                        ? "doc-item selected"
                        : "doc-item"
                    }

                    key={doc.name}
                  >

                    <div className="doc-icon">

                      {doc.icon}

                    </div>


                    <div className="doc-info">

                      <strong>
                        {doc.name}
                      </strong>

                      <span>
                        {doc.meta}
                      </span>

                    </div>


                    <MoreHorizontal
                      size={17}
                      className="more"
                    />

                  </button>

                )
              )}

            </div>


            {/* STORAGE */}

            <div className="storage">

              <div className="storage-top">

                <span>
                  Storage
                </span>

                <b>
                  18%
                </b>

              </div>


              <div className="progress">

                <i></i>

              </div>


              <small>
                1.8 GB of 10 GB used
              </small>

            </div>

          </aside>


          {/* CHAT */}

          <section
            className="panel chat-panel"
            id="chat"
          >


            {/* CHAT HEADER */}

            <div className="chat-head">

              <div className="active-doc">

                <div className="pdf-icon">

                  <FileText size={20} />

                </div>


                <div>

                  <strong>
                    Research Paper.pdf
                  </strong>

                  <span>
                    Ready for questions
                  </span>

                </div>

              </div>


              <div className="ready">

                <span className="green-dot"></span>

                AI Ready

              </div>

            </div>


            {/* CHAT MESSAGES */}

            <div className="chat-body">

              {messages.map(
                (message, index) => (

                  <div

                    className={
                      message.role === "ai"
                        ? "message ai"
                        : "message user"
                    }

                    key={index}
                  >

                    {message.role === "ai" && (

                      <div className="bot">

                        <Bot size={17} />

                      </div>

                    )}


                    <div className="bubble">

                      {message.text}

                    </div>

                  </div>

                )
              )}


              {/* SUGGESTIONS */}

              <div className="source-card">

                <div className="source-title">

                  <Sparkles size={15} />

                  Suggested questions

                </div>


                <div className="chips">

                  <button
                    onClick={() =>
                      useSuggestion(
                        "What is the main objective?"
                      )
                    }
                  >

                    What is the main objective?

                    <ChevronRight size={14} />

                  </button>


                  <button
                    onClick={() =>
                      useSuggestion(
                        "Summarize the key findings"
                      )
                    }
                  >

                    Summarize the key findings

                    <ChevronRight size={14} />

                  </button>


                  <button
                    onClick={() =>
                      useSuggestion(
                        "What methodology was used?"
                      )
                    }
                  >

                    What methodology was used?

                    <ChevronRight size={14} />

                  </button>

                </div>

              </div>

            </div>


            {/* CHAT INPUT */}

            <div className="composer">

              <div className="composer-box">

                <textarea

                  value={question}

                  onChange={(event) =>
                    setQuestion(
                      event.target.value
                    )
                  }

                  onKeyDown={(event) => {

                    if (
                      event.key === "Enter" &&
                      !event.shiftKey
                    ) {

                      event.preventDefault();

                      askQuestion();

                    }

                  }}

                  placeholder="Ask anything about your document..."

                  rows="1"

                />


                <button
                  className="send"
                  onClick={askQuestion}
                >

                  <Send size={18} />

                </button>

              </div>


              <div className="composer-hint">

                <span>
                  ↵ Enter to ask
                </span>

                <span>
                  Answers use document context
                </span>

              </div>

            </div>

          </section>

        </section>


        {/* =================================================
            UPLOAD SECTION
        ================================================= */}

        <section className="upload-section">

          <div className="section-heading">

            <div className="eyebrow">

              01 / INGEST

            </div>


            <h2>

              Give your documents

              <br />

              <span>
                a brain.
              </span>

            </h2>


            <p>

              Upload your PDF, DOCX or TXT file
              and turn static pages into an
              interactive knowledge base.

            </p>

          </div>


          <label className="dropzone">

            <input
  id="fileInput"
  type="file"
  accept=".pdf,.doc,.docx,.txt"
  onChange={(event) =>
    uploadDocument(
      event.target.files[0]
    )
  }
  hidden
/>


            <div
              className={
                uploaded
                  ? "upload-orb uploaded"
                  : "upload-orb"
              }
            >

              <Upload size={28} />

            </div>


            <h3>

              {uploaded
                ? "Document ready!"
                : "Drop your document here"
              }

            </h3>


            <p>

              {uploaded
                ? "Frontend demo loaded successfully."
                : "or click to browse from your computer"
              }

            </p>


            <div className="formats">

              <span>
                PDF
              </span>

              <span>
                DOCX
              </span>

              <span>
                TXT
              </span>

              <span>
                MAX 25 MB
              </span>

            </div>

          </label>

        </section>


        {/* =================================================
            FEATURES
        ================================================= */}

        <section
          className="feature-section"
          id="features"
        >

          <div className="section-heading centered">

            <div className="eyebrow">

              02 / INTELLIGENCE

            </div>


            <h2>

              Everything your documents

              <br />

              <span>
                never told you.
              </span>

            </h2>

          </div>


          <div className="feature-grid">


            <FeatureCard

              icon={<BrainCircuit size={22} />}

              title="Semantic understanding"

              description="Understands meaning and context instead of simply matching keywords."

            />


            <FeatureCard

              icon={<Zap size={22} />}

              title="Instant answers"

              description="Ask questions naturally and receive focused answers in seconds."

            />


            <FeatureCard

              icon={<FileText size={22} />}

              title="Source citations"

              description="Trace answers back to the exact page or relevant section."

            />


            <FeatureCard

              icon={<Database size={22} />}

              title="Multi-document memory"

              description="Connect multiple documents and explore knowledge across files."

            />

          </div>

        </section>


        {/* =================================================
            HOW IT WORKS
        ================================================= */}

        <section
          className="how-section"
          id="how"
        >

          <div className="section-heading centered">

            <div className="eyebrow">

              03 / WORKFLOW

            </div>


            <h2>

              From file to insight

              <br />

              <span>
                in three moves.
              </span>

            </h2>

          </div>


          <div className="steps">


            <Step
              number="01"
              title="Upload"
              description="Add your PDF, DOCX or TXT file to the workspace."
            />


            <Step
              number="02"
              title="Understand"
              description="DocuMind processes your content and builds searchable context."
            />


            <Step
              number="03"
              title="Ask"
              description="Chat naturally and receive grounded answers with sources."
            />

          </div>

        </section>

      </main>


      {/* =================================================
          FOOTER
      ================================================= */}

      <footer>

        <div className="brand">

          <div className="brand-mark">

            <BrainCircuit size={19} />

          </div>


          <div className="brand-name">

            DOCUMIND
            <span>AI</span>

          </div>

        </div>


        <p>

          AI-powered document intelligence
          • Hackathon prototype

        </p>

      </footer>

    </div>

  );

}


/* =========================================================
   FEATURE CARD
========================================================= */

function FeatureCard({
  icon,
  title,
  description
}) {

  return (

    <div className="feature-card">

      <div className="feature-icon">

        {icon}

      </div>


      <h3>
        {title}
      </h3>


      <p>
        {description}
      </p>


      <div className="feature-line"></div>

    </div>

  );

}


/* =========================================================
   STEP
========================================================= */

function Step({
  number,
  title,
  description
}) {

  return (

    <div className="step">

      <div className="step-num">

        {number}

      </div>


      <div>

        <h3>
          {title}
        </h3>

        <p>
          {description}
        </p>

      </div>

    </div>

  );

}


/* =========================================================
   START REACT
========================================================= */

createRoot(
  document.getElementById("root")
).render(

  <React.StrictMode>

    <App />

  </React.StrictMode>

);

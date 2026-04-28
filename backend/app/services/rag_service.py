from app.utils.text_splitter import split_text
from app.db.chroma_db import get_collection
from app.services.embedding_service import embed_text

from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


# -------------------------
# CLEAN RESPONSE
# -------------------------
def clean_response(text):
    if "<think>" in text:
        text = text.split("</think>")[-1]
    return text.strip()


# -------------------------
# NORMALIZE EMBEDDING
# -------------------------
def normalize_embedding(vec):
    if hasattr(vec, "tolist"):
        vec = vec.tolist()

    # flatten nested list if exists
    if isinstance(vec[0], list):
        vec = vec[0]

    return vec


# -------------------------
# PROCESS DOCUMENT
# -------------------------
def process_document(content):
    try:
        text = content.decode("utf-8", errors="ignore")

        # 🔥 Semantic chunking (important fix)
        chunks = split_text(text)

        collection = get_collection()

        embeddings = embed_text(chunks)

        for i, chunk in enumerate(chunks):
            collection.add(
                documents=[chunk],
                embeddings=[normalize_embedding(embeddings[i])],
                ids=[str(i)]
            )

        print("Document processed. Total chunks:", len(chunks))

    except Exception as e:
        print("Error in process_document:", e)


# -------------------------
# QUERY DOCUMENT
# -------------------------
def query_document(query):
    try:
        collection = get_collection()

        # 🔥 Query embedding
        query_embedding = normalize_embedding(embed_text([query])[0])

        # 🔥 Retrieve more chunks
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=5,   # increased for better coverage
            include=["documents", "distances"]
        )

        docs = results.get("documents", [[]])[0]
        scores = results.get("distances", [[]])[0]

        if not docs:
            return "No relevant data found in document."

        # 🔥 Re-ranking (best similarity first)
        sorted_docs = [doc for _, doc in sorted(zip(scores, docs))]

        # 🔥 Take top 3 best chunks
        top_docs = sorted_docs[:3]

        # 🔥 Build structured context
        context = "\n\n".join(top_docs)

        # 🔥 Debug (optional)
        print("Retrieved chunks:", top_docs)

        # 🔥 Better prompt (forces completeness)
        messages = [
            {
                "role": "system",
                "content": """You are an AI assistant.

- Carefully read ALL the provided context
- Do NOT skip any information
- If multiple topics/problems exist, list ALL of them
- Answer clearly and structured
- Do NOT include <think> or reasoning
- If answer not found, say: Not found in document
"""
            },
            {
                "role": "user",
                "content": f"""
Context:
{context}

Question:
{query}

Answer:
"""
            }
        ]

        # 🔥 LLM CALL (stable model)
        response = client.chat.completions.create(
            model="qwen/qwen3-32b",
            messages=messages
        )

        answer = response.choices[0].message.content

        return clean_response(answer)

    except Exception as e:
        print("Error in query_document:", e)
        return "Error processing query."
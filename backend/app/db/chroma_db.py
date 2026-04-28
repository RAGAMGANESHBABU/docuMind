import chromadb

client = chromadb.Client()

collection = client.get_or_create_collection(name="documind")

def get_collection():
    return collection
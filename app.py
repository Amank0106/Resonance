from fastapi import FastAPI,HTTPException
from gensim.models import KeyedVectors
import pandas as pd
from recommendor import Recommendor
from search import Search
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import RedirectResponse

app =FastAPI(title="music_recommendor",
    version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)
app.mount(
    "/resonance",
    StaticFiles(directory="frontend",html=True),
    name='frontend'
)

@app.get('/')
def home():
    return RedirectResponse(url="/resonance/")

model=KeyedVectors.load("model/embeddings.kv")
song_df=pd.read_csv("data/song.csv",dtype={"id":str})
song_df=song_df.set_index("id")
song_df.index=song_df.index.str.strip()
recommendor=Recommendor(model,song_df)
search=Search(song_df)

@app.get('/search')
def search_input(query:str):
    results=search.fuzzysearch(query)
    return results.reset_index().to_dict(orient='records')

@app.get('/recommendation')
def recommend(song_id:str,k:int=10):
    result=recommendor.print_recomendation(song_id,k)
    return result.reset_index().to_dict(orient='records')






from fastapi import FastAPI
from gensim.models import keyedvectors
import pandas as pd
from recommendor import Recommendor
from search import Search
app =FastAPI(title="music_recommendor",
    version="1.0.0")
@app.get('/')
def home():
    return {"message":"ready for some music !!!!"}


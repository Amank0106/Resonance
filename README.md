# Resonance

*One song leads to another.*

Search for a song, pick the artist, and explore **20 recommendations** based on which tracks appear near each other in playlists. Choose **Find similar** on any recommendation to start a new set, or open the song in Spotify search.

I trained Word2Vec on playlist sequences and implemented the **cosine similarity and top-k search** in Python and NumPy. FastAPI serves both the recommendation API and the HTML, CSS and JavaScript frontend on Render.

<!-- Add the public Render URL ending in /resonance/ here. -->

## Preview

![Resonance homepage with song search and vinyl artwork](images/homepage.png)

| Recommendations | Mobile view |
| --- | --- |
| <img src="images/recommendations.png" alt="Selected song and recommended tracks displayed as record sleeves" width="680"> | <img src="images/mobile.png" alt="Resonance on a phone" width="200"> |

## Explore music

- **Search by title.** RapidFuzz handles partial titles and typos. Check the artist beside each match to distinguish recordings with the same name.
- **Follow a recommendation.** Select a record sleeve to find similar songs. Use **Recently explored** to revisit earlier picks.
- **Play on Spotify.** Open a Spotify search for the title and artist in a new tab, then choose the recording to play.
- **Share a discovery.** Send someone a link to your selected song and its recommendations.

## How the recommender works

Searching for *Sway* can turn up recordings by Dean Martin and The Pussycat Dolls. Each has its own ID. The title helps you find the recording, while the ID determines which vector the recommender uses.

### 1. Learn from playlists

The training notebook uses the YES dataset’s [playlist sequences](https://storage.googleapis.com/maps-premium/dataset/yes_complete/train.txt) and [song metadata](https://storage.googleapis.com/maps-premium/dataset/yes_complete/song_hash.txt). Word2Vec treats each playlist as a sentence and each song ID as a word. Songs that appear among similar neighbors can end up close together in the embedding space, even if they rarely appear together.

| Word2Vec setting | Value |
| --- | --- |
| Architecture | CBOW |
| Vector dimensions | 32 |
| Maximum context window | 20 |
| Negative samples | 50 |
| Minimum song frequency | 1 |
| Training workers | 4 |

The context window controls how far the model looks around a song during training. The number of recommendations is a separate setting, `k`, which can change without retraining.

### 2. Find the recording

The `Search` class in `search.py` scores song titles with RapidFuzz’s `WRatio` and returns up to five matches. The selected ID connects the metadata in pandas to the trained Gensim `KeyedVectors`. Both use string IDs with surrounding whitespace removed.

### 3. Rank the catalog

The `Recommendor` class in `recommendor.py` compares the selected vector with every song vector using cosine similarity.

```python
def cosine_similarity(a, b):
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))
```

The recommender sorts the scores from highest to lowest, skips the selected song and looks up the titles and artists for the top *k* results. For *N* songs with *d* dimensions, scoring takes O(Nd) time and sorting takes O(N log N).

**Implementation check.** For one test song, the custom search returned the same 10 IDs in the same order as Gensim’s `most_similar()`, with small floating-point differences in the scores. I used that function only to check the ranking implementation. Recommendation quality on held-out playlists remains unmeasured.

## Run locally

Use Python 3.11 and run these commands in PowerShell from the repository root. The app expects `data/song.csv`, `model/embeddings.kv` and any companion vector files saved alongside it.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app:app --reload
```

Open [Resonance](http://127.0.0.1:8000/resonance/) or try the endpoints in [Swagger UI](http://127.0.0.1:8000/docs). FastAPI serves the files in `frontend/` under `/resonance/`.

### API examples

| Request | Response |
| --- | --- |
| [GET /search?query=sway](http://127.0.0.1:8000/search?query=sway) | Up to five matches with song IDs, titles and artists |
| [GET /recommendation?song_id=16353&k=20](http://127.0.0.1:8000/recommendation?song_id=16353&k=20) | Up to 20 recommendations for the selected ID |

To try another recording, use its `id` from the search response as `song_id`.

### Rebuild the embeddings

Run the preprocessing and training cells in `notebook/` with the repository root as the working directory. Once `song_df` is indexed by song ID, export the metadata and vectors.

```python
from pathlib import Path

Path("model").mkdir(exist_ok=True)
Path("data").mkdir(exist_ok=True)
model.wv.save("model/embeddings.kv")
song_df.to_csv("data/song.csv", index_label="id")
```

At startup, `app.py` loads the vectors with `KeyedVectors.load()`. The server can answer requests without training the model again.

## Limitations

The model learns from playlist context. It has no audio, lyrics or personal listening history to work with. A track that appears only once has very little context, and a new song needs an embedding before it can be recommended.

---

Built by [Aman Kumar](https://github.com/Amank0106)

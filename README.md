# Resonance

*One song leads to another.*

Resonance recommends music from the way songs appear together in playlists. Search for **Sway**, pick Dean Martin or The Pussycat Dolls, and get a different starting point for discovery. Each recording has its own song ID and embedding, even when two titles are identical. The recommendation engine implements cosine similarity, exhaustive nearest-neighbour search and Top-K ranking in Python and NumPy using learned Word2Vec embeddings.

**Built with** Python, Gensim, NumPy, Pandas, RapidFuzz and FastAPI. The web app is deployed on **Streamlit Community Cloud**.

<!-- Add the public Streamlit app URL here. -->

## How it works

1. **Find a recording.** RapidFuzz compares the query against song titles using `WRatio`. The search returns up to five matches with artist names and song IDs.
2. **Look up the song vector.** A Word2Vec model learns a 32-dimensional embedding for each song ID from nearby tracks in playlists. Songs can learn similar vectors even if they never appear together, provided they occur in similar surroundings.
3. **Rank the catalog.** The custom recommender retrieves the query vector and searches the embedding vocabulary, computes cosine similarity for each candidate, sorts the scores in descending order and returns the top K songs with their metadata.

The model learns from playlist order. It has no access to audio, lyrics or an individual listener’s history. A high score means two songs have similar playlist contexts, so it can surface connections across artists and genres.

## Custom recommendation engine

Gensim is used to train Word2Vec and store the learned embeddings. The retrieval algorithm is implemented independently. Gensim's `most_similar()` is used only as a reference to verify the implementation.

### Cosine similarity

The similarity between two song vectors is calculated as

$$
\operatorname{cosine}(a,b)=\frac{a\cdot b}{\lVert a\rVert_2\lVert b\rVert_2}
$$

```python
def cosine_similarity(a, b):
    dot_product = np.dot(a, b)
    product = np.linalg.norm(a) * np.linalg.norm(b)
    return dot_product / product
```

### Top-K retrieval

- Retrieve the selected song's embedding from the trained KeyedVectors.
- Iterate over the song IDs in the vocabulary and calculate their similarity scores.
- Sort the song ID and score pairs by descending similarity.
- Exclude the query song and keep the top K candidates.
- Resolve the recommended song IDs to their titles and artists using Pandas.

The exhaustive search takes $O(Nd)$ time for cosine similarity and $O(N\log N)$ for full sorting, where $N$ is the vocabulary size and $d=32$ is the embedding dimension.

Song title search is handled separately through RapidFuzz's `WRatio` scorer. The `Search` class uses the returned song IDs to look up artists and titles, while the `Recommendor` class handles vector similarity and ranking. Both are reusable Python modules exposed through FastAPI.

## Try the API locally

Use Python 3.11 and run the following commands from the repository root. The examples use Windows PowerShell.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Before starting the API, check that these files are available locally.

| Path | Contents |
| --- | --- |
| `data/song.csv` | Song metadata with columns `id`, `title` and `artists` |
| `model/embeddings.kv` | Trained Gensim KeyedVectors and any companion files saved alongside them |

If either file is missing, follow [Rebuild the model](#rebuild-the-model) below.

```powershell
python -m uvicorn main:app --reload
```

Open [Swagger UI](http://127.0.0.1:8000/docs) to try the endpoints.

| Request | Result |
| --- | --- |
| [GET /](http://127.0.0.1:8000/) | Welcome message |
| [GET /search?query=sway](http://127.0.0.1:8000/search?query=sway) | Matching recordings with titles, artists and IDs |
| [GET /recommendation?song_id=16353&k=5](http://127.0.0.1:8000/recommendation?song_id=16353&k=5) | Five recommendations for Dean Martin’s *Sway* |

For another song, copy its `id` from the search response into `song_id`. Omit `k` to request ten recommendations.

## Rebuild the model

The training notebook uses the YES playlist dataset. It reads [song sequences](https://storage.googleapis.com/maps-premium/dataset/yes_complete/train.txt) and a separate [song ID, title and artist lookup](https://storage.googleapis.com/maps-premium/dataset/yes_complete/song_hash.txt).

Run the preprocessing and training cells in `notebook/`. Keep song IDs as strings and strip surrounding whitespace so the metadata index matches the embedding keys.

| Training setting | Value |
| --- | --- |
| Word2Vec architecture | CBOW |
| Vector dimensions | 32 |
| Maximum context window | 20 |
| Negative samples | 50 |
| Minimum song frequency | 1 |
| Training workers | 4 |

With the notebook working directory set to the repository root, export the trained vectors and indexed metadata.

```python
from pathlib import Path

Path("model").mkdir(exist_ok=True)
Path("data").mkdir(exist_ok=True)

model.wv.save("model/embeddings.kv")
song_df.to_csv("data/song.csv", index_label="id")
```

The application loads the saved vectors directly with `KeyedVectors.load()`. Training only needs to run again when rebuilding the embeddings.

## Using the Streamlit app

1. Enter a song title. A partial title or a small typo is fine.
2. Check the artist and select the recording you want.
3. Explore the ten recommendations, then try a different recording to compare the results.

The hosted app runs in your browser. The local FastAPI setup above is for developers who want to test the endpoints or build their own interface.

## Validation and limitations

In a notebook check, the independently implemented cosine similarity and Top-K retrieval returned **10 out of 10 matching song IDs in the same order** as Gensim's `most_similar()` for one query, with only small floating-point differences in scores. The application uses the custom retrieval algorithm. This comparison checks its implementation for the tested query. Recommendation quality on unseen playlists remains unmeasured.

Songs that appear only once have very little training context. A useful next experiment is to hold out playlists before training, hide one track per playlist and measure how often it appears in the top ten recommendations.

---

Built by **Aman Kumar**

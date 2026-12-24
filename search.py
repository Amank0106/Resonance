from rapidfuzz import process, utils, fuzz
import pandas as pd
class Search():
    def __init__(self,song_df):
        self.song_df=song_df
        self.title =self.song_df['title'].unique()

    def fuzzysearch(self,query):
        results=process.extract(  
            query,
            self.title,
            scorer=fuzz.WRatio,
            limit=5,
            processor=utils.default_process)
        songs = []

        for title, score, idx in results:
            songs.append(
                self.song_df[self.song_df['title'] == title]
            )

        return pd.concat(songs) if songs else self.song_df.iloc[:0]
      


    

from rapidfuzz import process, utils, fuzz
class Search():
    def __init__(self,song_df):
        self.song_df=song_df

    def fuzzysearch(self,query):
        results=process.extract(  
            query,
            self.song_df['title'],
            scorer=fuzz.WRatio,
            limit=5,
            processor=utils.default_process)
        ids = [song_id for title, score, song_id in results]
        return self.song_df.loc[ids]


    

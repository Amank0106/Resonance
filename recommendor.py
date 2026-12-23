import numpy as np
import pandas as pd
from gensim.models import KeyedVectors
model=KeyedVectors.load('model/embeddings.kv')
class recommendor():
    def __init__(self,model,song_df):
        self.model=model
        self.song_df=song_df
    
    def show(self,idx):
        return self.song_df.loc[idx]

    def cosine_similarity(self,a,b):
        dot_product=np.dot(a,b)
        product=(np.linalg.norm(a))*(np.linalg.norm(b))
        return dot_product/product

    def top_k(self,idx,k):
        l=[]
        v=self.model[idx]
        for song_id in self.model.wv.index_to_key:
                l.append([song_id,self.cosine_similarity(v,self.model.wv[song_id])])
        l.sort(key=lambda x:x[1],reverse=True)
        return l[1:k+1]

    def print_recomendation(self,song_id,k):
           similar=np.array(self.top_k(song_id,k))[:,0]
           songs=[]
           for song_id in similar :
                 songs.append(self.show(song_id))
           return pd.DataFrame(songs)
             
         
  
    
    
    
   
    

    
    


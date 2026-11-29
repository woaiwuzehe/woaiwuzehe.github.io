import {SongCover} from './Movie2SongMedia';
import {webUrl,type Cover,type Song} from './movie2song-data';
import {RecordIcon} from './Movie2SongIcons';

export function Movie2SongSongRow({song,cover,letter,legacy=false}:{song:Song;cover?:Cover;letter:'A'|'B';legacy?:boolean}){
  const listen=song.listen_url||(legacy?cover?.source_url:''),label=`Listen to ${song.title} — opens in a new tab`;
  return <article className="pair-song" data-song-id={song.song_id} data-letter={letter}>
    <span className="pair-letter" aria-label={`Song ${letter}`}>{letter}</span>
    <SongCover song={song} cover={cover}/>
    <div className="pair-song-copy"><h3>{song.title}</h3><p className="song-artist">{song.artist}</p></div>
    {listen&&webUrl(listen)?<a className="system-button listen-link" href={listen} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}><RecordIcon/></a>:<span className="listen-pending">Listen link pending</span>}
  </article>;
}

const leaves=[...document.querySelectorAll('.leaf')];
const playButton=document.getElementById('playMusic');
const songUrl=new URL(playButton.dataset.songUrl);
const videoId=songUrl.hostname.includes('youtu.be')
  ? songUrl.pathname.slice(1).split('/')[0]
  : songUrl.searchParams.get('v') || songUrl.pathname.split('/').filter(Boolean).pop();
const isLocalFile=window.location.protocol==='file:';
let current=0;
let player, ready=false, pendingPlay=false, embedFailed=false;

if(isLocalFile){
  document.getElementById('playMusic').textContent='▶ Escuchar canción';
  document.getElementById('listeningNote').textContent=
    'La canción se abrirá para que la escuches. Cuando termine, vuelve a esta hoja y pulsa “Seguir leyendo”.';
}

function showLeaf(i){
  leaves.forEach((x,idx)=>x.classList.toggle('active',idx===i));
  current=i;
  updateUI();
  window.scrollTo({top:0,behavior:'smooth'});
}

function nextLeaf(){
  if(current<leaves.length-1) showLeaf(current+1);
}

function updateUI(){
  document.getElementById('bar').style.width=((current)/(leaves.length-1)*100)+'%';
  document.getElementById('pageNo').textContent=current===0?'':String(current).padStart(2,'0');
}

window.onYouTubeIframeAPIReady=function(){
  player=new YT.Player('player',{
    height:'200',width:'240',videoId,
    playerVars:{playsinline:1,controls:1,rel:0},
    events:{
      onReady:()=>{
        ready=true;
        if(pendingPlay){
          pendingPlay=false;
          player.playVideo();
        }
      },
      onStateChange:event=>{
        const playing=event.data===YT.PlayerState.PLAYING;
        document.getElementById('record').classList.toggle('playing',playing);
        document.getElementById('playMusic').textContent=playing?'❚❚ Pausar':'▶ Reproducir';
      },
      onError:()=>{
        embedFailed=true;
        document.getElementById('yt').classList.remove('visible');
        document.getElementById('playMusic').textContent='▶ Escuchar canción';
        document.getElementById('listeningNote').textContent=
          'Ábrela para escucharla y, cuando termine, vuelve a esta hoja para seguir leyendo el libro.';
      }
    }
  });
};

function startMusic(){
  if(isLocalFile || embedFailed){
    window.open(songUrl.href,'_blank','noopener,noreferrer');
    return;
  }

  document.getElementById('yt').classList.add('visible');
  if(!ready){
    pendingPlay=true;
    document.getElementById('playMusic').textContent='Cargando…';
    return;
  }

  if(player.getPlayerState()===YT.PlayerState.PLAYING){
    player.pauseVideo();
  }else{
    player.playVideo();
  }
}

function answer(type){
  const box=document.getElementById('answer');
  box.style.display='block';
  box.innerHTML=type==='yes'
    ? 'Entonces ya tenemos nuestra primera cita pendiente.<br><br>Lo demás lo vamos descubriendo con calma.'
    : 'También está bien. Lo importante para mí es que podamos hablarlo con calma y que tú te sientas cómoda con lo que venga.';
}

document.querySelectorAll('[data-action="next"]').forEach(button => {
  button.addEventListener('click', nextLeaf);
});
playButton.addEventListener('click', startMusic);
document.querySelectorAll('[data-answer]').forEach(button => {
  button.addEventListener('click', () => answer(button.dataset.answer));
});

updateUI();

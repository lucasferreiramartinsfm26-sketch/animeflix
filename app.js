// AnimeFlix - conexão com Supabase
const SUPABASE_URL = "https://bvlxnbqzhxkqfrynqiib.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_pxVXOVNxB7XYK_dTR95lLg_hvRIbd1u";
const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const demoAnime = [
  {id:"open-bbb",title:"Big Buck Bunny",genre:"Animação independente",year:2008,description:"Curta de animação da Blender Foundation. Obra licenciada em Creative Commons Atribuição 3.0 (CC BY 3.0).",symbol:"🐰",colors:["#315a42","#8abf69"]},
  {id:"open-sintel",title:"Sintel",genre:"Animação independente · Licença aberta",year:2010,description:"Curta de fantasia da Blender Foundation sobre uma jovem em busca de um pequeno dragão. Licença Creative Commons Atribuição 3.0 (CC BY 3.0).",symbol:"🐉",colors:["#315a42","#8abf69"]},
  {id:"open-tears",title:"Tears of Steel",genre:"Animação independente · Licença aberta",year:2012,description:"Curta de ficção científica da Blender Institute, com atores e efeitos visuais. Licença Creative Commons Atribuição 3.0 (CC BY 3.0).",symbol:"🤖",colors:["#315a42","#8abf69"]},
  {id:"open-elephants",title:"Elephants Dream",genre:"Animação independente · Licença aberta",year:2006,description:"Animação de ficção científica da Blender Foundation, conhecida como o primeiro open movie da iniciativa. Filme sob Creative Commons Atribuição 2.5 (CC BY 2.5); confira as condições específicas dos materiais associados.",symbol:"🐘",colors:["#315a42","#8abf69"]},
  {id:"open-seder",title:"Seder-Masochism",genre:"Longa-metragem independente",year:2018,description:"Longa-metragem de animação musical de Nina Paley, com cerca de 78 minutos. A criadora dedicou as animações e imagens ao domínio público (CC0), mas informa que as músicas continuam protegidas por direitos próprios.",symbol:"🎞️",colors:["#315a42","#8abf69"]},
  {id:"open-sita",title:"Sita Sings the Blues",genre:"Longa-metragem independente",year:2008,description:"Longa-metragem de animação independente de Nina Paley, com cerca de 82 minutos. Disponibilizado pela criadora sob CC0, com ressalvas específicas para músicas da trilha sonora.",symbol:"🎬",colors:["#315a42","#8abf69"]},
  {id:"demo-1",title:"Crônicas de Aether",genre:"Fantasia",year:2025,description:"Uma jornada por reinos flutuantes onde jovens guardiões descobrem poderes antigos.",symbol:"A",colors:["#47306f","#d66d9d"]},
  {id:"demo-2",title:"Além do Horizonte",genre:"Aventura",year:2024,description:"Uma equipe improvável parte em busca de uma cidade que aparece apenas ao amanhecer.",symbol:"H",colors:["#174d68","#42b7bb"]},
  {id:"demo-3",title:"Código Estelar",genre:"Ficção científica",year:2026,description:"Em uma estação distante, uma mensagem misteriosa muda o destino da tripulação.",symbol:"星",colors:["#172d61","#7868d8"]},
  {id:"demo-4",title:"Lâmina do Crepúsculo",genre:"Ação",year:2025,description:"Uma aprendiz precisa proteger sua vila quando antigas sombras despertam.",symbol:"刃",colors:["#713c35","#d68a52"]},
  {id:"demo-5",title:"Jardim das Nuvens",genre:"Fantasia",year:2023,description:"Dois amigos encontram um jardim secreto acima das nuvens e seus habitantes.",symbol:"雲",colors:["#326b70","#91c8b6"]},
  {id:"demo-6",title:"Rota dos Sete Mares",genre:"Aventura",year:2024,description:"Uma navegadora cruza mares desconhecidos atrás de pistas sobre sua família.",symbol:"海",colors:["#17436f","#54a7d5"]}
];

let animeList = demoAnime;
let currentUser = null;
let favoriteIds = new Set();
let authMode = "login";
let isPlatformAdmin = false;
let adminCheckVersion = 0;

const $ = (selector) => document.querySelector(selector);
const grid=$("#animeGrid"), search=$("#searchInput"), filter=$("#genreFilter");
const count=$("#resultCount"), empty=$("#emptyState"), detailsDialog=$("#animeDialog"), loginDialog=$("#loginDialog");

function render(){
  const term=search.value.trim().toLocaleLowerCase("pt-BR"), genre=filter.value;
  const items=animeList.filter(a=>{
    const genres=Array.isArray(a.genres)?a.genres.filter(Boolean):(a.genre?[a.genre]:[]);
    const matchesGenre=!genre||(genre==="A classificar"?!genres.length:genres.includes(genre));
    return (a.title||"").toLocaleLowerCase("pt-BR").includes(term)&&matchesGenre;
  });
  count.textContent=items.length+" título(s)";
  empty.hidden=items.length>0;
  grid.innerHTML=items.map(a=>{
    const id=a.id, title=escapeHtml(a.title), genres=Array.isArray(a.genres)?a.genres.filter(Boolean):(a.genre?[a.genre]:[]), category=escapeHtml(genres.length?genres.join(" · "):"A classificar");
    const year=a.release_year||a.year||"Anime";
    const description=escapeHtml(a.synopsis||a.description||"Sinopse ainda não cadastrada.");
    const cover=a.cover_url;
    const art=cover?'<img class="poster-image" src="'+escapeAttr(cover)+'" alt="Capa de '+title+'" loading="lazy">':'<div class="poster-placeholder"><span>'+escapeHtml((a.symbol||a.title?.[0]||"A"))+'</span><small>ANIMEFLIX</small><strong>'+title+'</strong></div>';
    const favorite=favoriteIds.has(id);
    return '<article class="anime-card"><div class="poster" style="--c1:#47306f;--c2:#35a99f">'+art+'</div><div class="card-body"><span class="card-meta">'+category.toUpperCase()+' · '+year+'</span><h3>'+title+'</h3><p>'+description+'</p><div class="card-actions"><button class="details-button" data-details="'+escapeAttr(id)+'">Ver detalhes</button><a class="details-button official-watch-button" href="https://www.justwatch.com/br/busca?q='+encodeURIComponent(a.title||"anime")+'" target="_blank" rel="noopener noreferrer" aria-label="Encontrar onde assistir '+escapeAttr(a.title)+' oficialmente no Brasil">Onde assistir ↗</a>'+(currentUser&&/^[0-9a-f-]{36}$/i.test(String(id))?'<button class="favorite-button '+(favorite?'is-favorite':'')+'" data-favorite="'+escapeAttr(id)+'" aria-label="'+(favorite?'Remover dos':'Adicionar aos')+' favoritos">'+(favorite?'♥':'♡')+'</button>':'')+'</div></div></article>';
  }).join("");
  grid.querySelectorAll("[data-details]").forEach(b=>b.addEventListener("click",()=>showDetails(b.dataset.details)));
  grid.querySelectorAll("[data-favorite]").forEach(b=>b.addEventListener("click",()=>toggleFavorite(b.dataset.favorite)));
}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function escapeAttr(value){return escapeHtml(value);}
function getYouTubeVideoId(value){
  if(typeof value!=="string")return null;
  try{
    const url=new URL(value);
    if(url.protocol!=="https:")return null;
    let id=null;
    if(url.hostname==="youtu.be")id=url.pathname.split("/").filter(Boolean)[0];
    else if(["youtube.com","www.youtube.com","m.youtube.com","youtube-nocookie.com","www.youtube-nocookie.com"].includes(url.hostname)){
      if(url.pathname==="/watch")id=url.searchParams.get("v");
      else if(/^\/(embed|shorts)\//.test(url.pathname))id=url.pathname.split("/")[2];
    }
    return id&&/^[A-Za-z0-9_-]{11}$/.test(id)?id:null;
  }catch{return null;}
}
async function showDetails(id){
  const a=animeList.find(item=>String(item.id)===String(id)); if(!a)return;
  $("#dialogGenre").textContent=(a.genres||[a.genre||"Anime"]).join(" · ")+" · "+(a.release_year||a.year||"");
  $("#dialogTitle").textContent=a.title;
  $("#dialogDescription").textContent=a.synopsis||a.description||"";
  const episodeList=$("#dialogEpisodes");
  let legalSearch=document.getElementById("legalWatchSearch");
  if(!legalSearch){
    legalSearch=document.createElement("a");
    legalSearch.id="legalWatchSearch";
    legalSearch.className="legal-watch-link";
    legalSearch.target="_blank";
    legalSearch.rel="noopener noreferrer";
    episodeList.before(legalSearch);
  }
  legalSearch.href="https://www.justwatch.com/br/busca?q="+encodeURIComponent(a.title||"anime");
  legalSearch.textContent="Encontrar onde assistir "+(a.title||"este anime")+" oficialmente no Brasil ↗";
  legalSearch.setAttribute("aria-label","Buscar "+(a.title||"este anime")+" em serviços oficiais de streaming no Brasil");
  episodeList.textContent="Carregando episódios...";
  detailsDialog.showModal();
  let rightsBox=document.getElementById("dialogRights");
  if(!rightsBox){rightsBox=document.createElement("section");rightsBox.id="dialogRights";rightsBox.className="dialog-note";episodeList.after(rightsBox);}
  rightsBox.textContent="Consultando fonte e situação da licença...";
  if(String(id)==="open-elephants"){
    episodeList.innerHTML='<div class="episode-item"><span><strong>Filme completo · 2006</strong><small>Blender Foundation · aproximadamente 11 minutos</small></span><button class="episode-watch" type="button" id="playOpenMovie">Assistir</button></div>';
    rightsBox.innerHTML='<strong>Obra aberta — Creative Commons Atribuição 2.5 (CC BY 2.5)</strong><p>Elephants Dream — © copyright 2006, Blender Foundation / Netherlands Media Art Institute / www.elephantsdream.org.</p><p>Licença do filme: <a href="https://creativecommons.org/licenses/by/2.5/" target="_blank" rel="noopener noreferrer">CC BY 2.5</a>. Permite compartilhamento e adaptação, inclusive comercial, com atribuição adequada. Atenção: arquivos de trilhas sonoras e materiais de produção associados podem ter licenças próprias; esta indicação refere-se ao filme conforme a página oficial.</p><p>Fonte oficial: <a href="https://orange.blender.org/download/" target="_blank" rel="noopener noreferrer">Elephants Dream — Blender Foundation</a>.</p>';
    legalSearch.href="https://orange.blender.org/download/";
    legalSearch.textContent="Abrir fonte oficial e opções de reprodução ↗";
    $("#playOpenMovie").addEventListener("click",()=>{
      episodeList.innerHTML='<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/TLkA0arelTem?autoplay=1&rel=0" title="Elephants Dream — Blender Foundation" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>';
    });
    return;
  }
  if(String(id)==="open-seder"){
    episodeList.innerHTML='<div class="episode-item"><span><strong>Longa-metragem completo · 2018</strong><small>Nina Paley · aproximadamente 78 minutos</small></span><a class="episode-watch" href="https://archive.org/details/sedermasochism/" target="_blank" rel="noopener noreferrer">Assistir na fonte indicada pela criadora ↗</a></div>';
    rightsBox.innerHTML='<strong>CC0 para as animações e imagens — música com direitos separados</strong><p>Seder-Masochism — Nina Paley. A criadora anunciou a dedicação das animações e imagens ao domínio público por CC0.</p><p><strong>Atenção:</strong> a própria criadora informa que a música permanece sob direitos de seus titulares. Por isso, o AnimeFlix apenas direciona à página indicada pela criadora no Internet Archive; não hospeda, extrai nem redistribui o filme ou a trilha sonora.</p><p>Fonte oficial e declaração de direitos: <a href="https://sedermasochism.com/" target="_blank" rel="noopener noreferrer">site de Nina Paley</a>. <a href="https://archive.org/details/sedermasochism/" target="_blank" rel="noopener noreferrer">Página do filme no Internet Archive</a>.</p>';
    legalSearch.href="https://archive.org/details/sedermasochism/";
    legalSearch.textContent="Abrir a página indicada pela criadora ↗";
    return;
  }
  if(String(id)==="open-sita"){
    episodeList.innerHTML='<div class="episode-item"><span><strong>Longa-metragem completo · 2008</strong><small>Nina Paley · aproximadamente 82 minutos</small></span><a class="episode-watch" href="https://www.sitasingstheblues.com/watch.html" target="_blank" rel="noopener noreferrer">Assistir na página oficial ↗</a></div>';
    rightsBox.innerHTML='<strong>Licença declarada pela criadora — CC0, com ressalvas</strong><p>Sita Sings the Blues — © Nina Paley. A criadora declara ter dedicado a obra ao domínio público (CC0), permitindo copiar, compartilhar, exibir e redistribuir o filme.</p><p><strong>Atenção:</strong> algumas composições musicais incluídas na trilha sonora possuem direitos separados e condições mais restritivas. A criadora explica que essas músicas podem ser ouvidas no contexto do filme original, mas não devem ser extraídas ou distribuídas separadamente. Antes de qualquer hospedagem própria, download ou uso comercial no AnimeFlix, é necessário revisar as condições específicas.</p><p>Fonte de exibição: <a href="https://www.sitasingstheblues.com/watch.html" target="_blank" rel="noopener noreferrer">página oficial para assistir</a>. Licença e ressalvas: <a href="https://www.sitasingstheblues.com/totalcompliance.html" target="_blank" rel="noopener noreferrer">detalhes publicados pela criadora</a>.</p>';
    legalSearch.href="https://www.sitasingstheblues.com/watch.html";
    legalSearch.textContent="Assistir Sita Sings the Blues na página oficial ↗";
    return;
  }
  const openFilms={
    "open-bbb":{year:2008,video:"YE7VzlLtp-4",credit:"© copyright 2008, Blender Foundation / www.bigbuckbunny.org",source:"https://peach.blender.org/",sourceName:"Projeto Peach / Blender Foundation",duration:"aproximadamente 10 minutos"},
    "open-sintel":{year:2010,video:"eRsGyueVLvQ",credit:"© copyright Blender Foundation | durian.blender.org",source:"https://durian.blender.org/sharing/",sourceName:"Projeto Durian / Blender Foundation",duration:"aproximadamente 15 minutos"},
    "open-tears":{year:2012,video:"R6MlUcmOul8",credit:"(CC) Blender Foundation | mango.blender.org",source:"https://mango.blender.org/about/",sourceName:"Projeto Mango / Blender Institute",duration:"aproximadamente 12 minutos"}
  };
  const openFilm=openFilms[String(id)];
  if(openFilm){
    const filmTitle=a.title||"Animação independente";
    episodeList.innerHTML='<div class="episode-item"><span><strong>Filme completo · '+openFilm.year+'</strong><small>Blender Foundation · '+openFilm.duration+'</small></span><button class="episode-watch" type="button" id="playOpenMovie">Assistir</button></div>';
    rightsBox.innerHTML='<strong>Obra aberta — Creative Commons Atribuição 3.0 (CC BY 3.0)</strong><p>'+escapeHtml(filmTitle)+' — '+escapeHtml(openFilm.credit)+'.</p><p>Licença: <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>. Permite compartilhamento e adaptação, inclusive comercial, com atribuição adequada, link para a licença e indicação de alterações. Os créditos originais do filme devem ser mantidos.</p><p>Fonte oficial: <a href="'+escapeAttr(openFilm.source)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(openFilm.sourceName)+'</a>.</p>';
    legalSearch.href="https://www.youtube.com/watch?v="+openFilm.video;
    legalSearch.textContent="Abrir vídeo oficial da Blender Foundation no YouTube ↗";
    $("#playOpenMovie").addEventListener("click",()=>{
      episodeList.innerHTML='<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/'+openFilm.video+'?autoplay=1&rel=0" title="'+escapeAttr(filmTitle)+' — Blender Foundation" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>';
    });
    return;
  }
  if(!/^[0-9a-f-]{36}$/i.test(String(id))){
    episodeList.textContent="Este título demonstrativo ainda não possui episódios cadastrados.";
    return;
  }
  const {data:rights,error:rightsError}=await client.from("anime_rights_sources")
    .select("source_name,source_url,rights_holder,territory,permission_evidence_url")
    .eq("anime_id",id).eq("license_status","authorized").not("permission_evidence_url","is",null)
    .or("territory.ilike.%Brasil%,territory.ilike.%Mundial%,territory.ilike.%Worldwide%");
  if(rightsError||!rights?.length){
    episodeList.textContent="A reprodução está indisponível até a confirmação da licença do titular.";
    rightsBox.textContent="Ainda não existe autorização documentada para este título.";
    return;
  }
  rightsBox.innerHTML="<strong>Fonte autorizada</strong>"+rights.map(item=>'<p>'+escapeHtml(item.source_name)+' · '+escapeHtml(item.rights_holder||"Titular não informado")+' · '+escapeHtml(item.territory||"Território não informado")+'<br><a href="'+escapeAttr(item.source_url)+'" target="_blank" rel="noopener noreferrer">Abrir fonte</a> · <a href="'+escapeAttr(item.permission_evidence_url)+'" target="_blank" rel="noopener noreferrer">Comprovante</a></p>').join("");
  const {data,error}=await client.from("episodes")
    .select("id,season_number,episode_number,title,video_url")
    .eq("anime_id",id).eq("is_published",true)
    .order("season_number",{ascending:true}).order("episode_number",{ascending:true});
  if(error){
    episodeList.textContent="Não foi possível carregar os episódios agora.";
    console.warn("Falha ao carregar episódios:",error.message);
    return;
  }
  if(!data||!data.length){
    episodeList.textContent="Ainda não há episódios publicados para este anime.";
  } else {
  episodeList.innerHTML=data.map(ep=>{
    const label="Temporada "+ep.season_number+" · Episódio "+ep.episode_number;
    const title=escapeHtml(ep.title||"Sem título");
    const videoId=getYouTubeVideoId(ep.video_url);
    const safeUrl=typeof ep.video_url==="string"&&/^https:\/\//i.test(ep.video_url)?ep.video_url:null;
    const action=videoId
      ?'<button class="episode-watch" type="button" data-play-video="'+videoId+'">Assistir</button>'
      :(safeUrl?'<a href="'+escapeAttr(safeUrl)+'" target="_blank" rel="noopener noreferrer">Abrir vídeo</a>':'<span class="episode-unavailable">Vídeo não cadastrado</span>');
    return '<div class="episode-item"><span><strong>'+escapeHtml(label)+'</strong><small>'+title+'</small></span>'+action+'</div>';
  }).join("");
  episodeList.querySelectorAll("[data-play-video]").forEach(button=>{
    button.addEventListener("click",()=>{
      const videoId=button.dataset.playVideo;
      let player=document.getElementById("animeEpisodePlayer");
      if(!player){player=document.createElement("div");player.id="animeEpisodePlayer";episodeList.prepend(player);}
      player.innerHTML='<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/'+videoId+'?autoplay=1&rel=0" title="Reprodução do episódio" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>';
      player.scrollIntoView({behavior:"smooth",block:"nearest"});
    });
  });
  }
}
async function loadCatalog(){
  const {data,error}=await client.from("anime_catalog_public").select("id,title,genres,release_year,status,synopsis,cover_url").order("created_at",{ascending:false});
  if(error){console.warn("Catálogo remoto indisponível; usando catálogo demonstrativo.",error.message);return;}
  if(data)animeList=[...data.filter(a=>!String(a.id).startsWith("open-")), ...demoAnime.filter(a=>String(a.id).startsWith("open-"))];
  populateGenreFilter();
}
function populateGenreFilter(){
  const selected=filter.value;
  const genres=[...new Set(animeList.flatMap(a=>Array.isArray(a.genres)?a.genres.filter(Boolean):(a.genre?[a.genre]:[])))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
  const hasUnclassified=animeList.some(a=>!(Array.isArray(a.genres)?a.genres.filter(Boolean).length:a.genre));
  filter.innerHTML='<option value="">Todos os gêneros</option>'+
    genres.map(g=>'<option value="'+escapeAttr(g)+'">'+escapeHtml(g)+'</option>').join("")+
    (hasUnclassified?'<option value="A classificar">A classificar</option>':"");
  if([...filter.options].some(option=>option.value===selected))filter.value=selected;
}
async function loadFavorites(){
  favoriteIds.clear();
  if(!currentUser){render();return;}
  const {data,error}=await client.from("favorites").select("anime_id").eq("user_id",currentUser.id);
  if(!error&&data)data.forEach(row=>favoriteIds.add(row.anime_id));
  render();
}
async function toggleFavorite(animeId){
  if(!currentUser){openAuth();return;}
  const exists=favoriteIds.has(animeId);
  const result=exists
    ?await client.from("favorites").delete().eq("user_id",currentUser.id).eq("anime_id",animeId)
    :await client.from("favorites").insert({user_id:currentUser.id,anime_id:animeId});
  if(result.error){alert("Não foi possível atualizar os favoritos. Tente novamente.");return;}
  if(exists)favoriteIds.delete(animeId);else favoriteIds.add(animeId);
  render();
}
function openAuth(){
  setAuthMode("login");
  $("#authMessage").textContent="";
  try {
    if (!loginDialog.open && typeof loginDialog.showModal === "function") loginDialog.showModal();
    else loginDialog.setAttribute("open","");
  } catch (error) {
    loginDialog.setAttribute("open","");
    console.error("Falha ao abrir a janela de login:", error);
  }
}
function setAuthMode(mode){
  authMode=mode;const signup=mode==="signup";
  $("#authHeading").textContent=signup?"Criar sua conta":"Entrar na sua conta";
  $("#nameLabel").hidden=!signup;$("#authName").hidden=!signup;$("#authName").required=signup;
  $("#authPassword").autocomplete=signup?"new-password":"current-password";
  $("#authSubmit").textContent=signup?"Criar conta":"Entrar";
  $("#authSwitch").innerHTML=signup?'Já tem uma conta? <button type="button" id="toggleAuth">Entrar</button>':'Ainda não tem conta? <button type="button" id="toggleAuth">Criar conta</button>';
  $("#toggleAuth").addEventListener("click",()=>setAuthMode(signup?"login":"signup"));
}
async function handleAuth(event){
  event.preventDefault();const email=$("#authEmail").value.trim(),password=$("#authPassword").value,name=$("#authName").value.trim();
  const submit=$("#authSubmit");submit.disabled=true;submit.textContent="Aguarde...";
  $("#authMessage").textContent="";
  try{
    if(authMode==="signup"){
      const {data,error}=await client.auth.signUp({email,password,options:{data:{display_name:name}}});
      if(error)throw error;
      if(data.user&&!data.session){$("#authMessage").textContent="Cadastro iniciado! Confira seu e-mail para confirmar a conta e depois entre.";return;}
      if(data.user&&data.session){await client.from("profiles").upsert({id:data.user.id,display_name:name});}
    }else{
      const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;
      if(!data.session?.user)throw new Error("O Supabase não confirmou uma sessão de login. Confira e-mail e senha e tente novamente.");
      currentUser=data.session.user;
      $("#loginButton").textContent="Minha conta";
    }
    $("#authMessage").textContent="Conta conectada com sucesso!";
    if(!currentUser) {
      await refreshUser();
    } else {
      updateAccountUI();
      await refreshAdminAccess();
      await loadFavorites();
    }
    if(!currentUser)throw new Error("O login foi aceito, mas o navegador não manteve a sessão. Tente novamente e, se persistir, envie esta mensagem.");
    setTimeout(()=>loginDialog.close(),700);
  }catch(error){$("#authMessage").textContent=error.message||"Não foi possível concluir. Confira os dados e tente novamente.";}
  finally{submit.disabled=false;submit.textContent=authMode==="signup"?"Criar conta":"Entrar";}
}
function updateAccountUI(){
  $("#loginButton").textContent=currentUser?"Minha conta":"Entrar";
  $("#authForm").hidden=!!currentUser;
  $("#authSwitch").hidden=!!currentUser;
  $("#logoutButton").hidden=!currentUser;
  if(currentUser){
    $("#authHeading").textContent="Olá! Sua conta está conectada.";
    $("#authMessage").textContent=currentUser.email||"";
  }
}
async function refreshUser(){
  const {data,error}=await client.auth.getSession();
  if(error)console.warn("Não foi possível recuperar a sessão:",error.message);
  // Uma leitura antiga sem sessão não pode apagar um login concluído enquanto ela aguardava.
  const sessionUser=data.session?.user||null;
  if(sessionUser) currentUser=sessionUser;
  else if(!currentUser) currentUser=null;
  if(currentUser){await client.from("profiles").upsert({id:currentUser.id,display_name:currentUser.user_metadata?.display_name||null},{onConflict:"id"});}
  updateAccountUI();
  await refreshAdminAccess();
  await loadFavorites();
}

async function logout(){
  const {error}=await client.auth.signOut();
  if(error){$("#authMessage").textContent=error.message;return;}
  currentUser=null;favoriteIds.clear();$("#authForm").hidden=false;$("#authSwitch").hidden=false;$("#authMessage").textContent="Você saiu da sua conta.";
  await refreshUser();
}

async function refreshAdminAccess(){
  const {data,error}=await client.auth.getUser();
  if(error){console.warn("Falha ao confirmar usuário:",error.message);return;}
  currentUser=data?.user||null;
  // A identificação controla apenas a exibição; as operações continuam protegidas por RLS.
  isPlatformAdmin=currentUser?.id==="f8c68d69-42fc-4f50-86b2-868dc7dc91c6";
  const adminButton=document.getElementById("adminPanelButton");
  if(adminButton){adminButton.hidden=!isPlatformAdmin;if(!adminButton.dataset.bound){adminButton.addEventListener("click",openAdminPanel);adminButton.dataset.bound="1";}}
}
async function openAdminPanel(){
  let panel=document.getElementById("adminDialog");
  if(!panel){
    panel=document.createElement("dialog");panel.id="adminDialog";
    panel.innerHTML=`
      <button class="dialog-close" id="closeAdmin" aria-label="Fechar">×</button>
      <p class="eyebrow">ÁREA RESTRITA</p><h2>Painel administrativo</h2>
      <p>Cadastre somente títulos e episódios que você tenha autorização para disponibilizar.</p>
      <form id="animeAdminForm" class="auth-form">
        <label for="adminAnimeTitle">Nome do anime</label><input id="adminAnimeTitle" required maxlength="160">
        <label for="adminAnimeSynopsis">Sinopse</label><textarea id="adminAnimeSynopsis" rows="3"></textarea>
        <label for="adminAnimeCover">URL da capa (opcional)</label><input id="adminAnimeCover" type="url" placeholder="https://...">
        <label for="adminAnimeGenres">Gêneros (separe por vírgula)</label><input id="adminAnimeGenres" placeholder="Ação, Fantasia">
        <label for="adminAnimeYear">Ano</label><input id="adminAnimeYear" type="number" min="1900" max="2100">
        <label for="adminAnimeStatus">Situação</label><select id="adminAnimeStatus"><option value="ongoing">Em lançamento</option><option value="completed">Concluído</option><option value="upcoming">Em breve</option></select>
        <label class="admin-check"><input id="adminAnimePublish" type="checkbox"> Publicar no catálogo imediatamente</label>
        <button class="primary-button auth-submit" type="submit" id="adminAnimeSubmit">Salvar anime</button>
      </form>
      <p class="auth-message" id="adminMessage" role="status"></p>
      <hr class="admin-divider">
      <h3>Completar dados do catálogo</h3>
      <p>Busca gêneros e ano de lançamento em uma base pública de metadados. Só atualiza campos vazios; não importa episódios nem capas protegidas.</p>
      <button class="primary-button auth-submit" type="button" id="enrichAnimeButton">Completar todo o catálogo</button>
      <p class="auth-message" id="enrichProgress" role="status" aria-live="polite"></p>
      <hr class="admin-divider">
      <h3>Adicionar episódio</h3>
      <form id="episodeAdminForm" class="auth-form">
        <label for="adminEpisodeAnime">Anime</label><select id="adminEpisodeAnime" required></select>
        <label for="adminEpisodeSeason">Temporada</label><input id="adminEpisodeSeason" type="number" min="1" value="1" required>
        <label for="adminEpisodeNumber">Número do episódio</label><input id="adminEpisodeNumber" type="number" min="1" required>
        <label for="adminEpisodeTitle">Título do episódio</label><input id="adminEpisodeTitle" required>
        <label for="adminEpisodeVideo">URL do vídeo licenciado (opcional)</label><input id="adminEpisodeVideo" type="url" placeholder="https://...">
        <label class="admin-check"><input id="adminEpisodePublish" type="checkbox"> Publicar episódio</label>
        <button class="primary-button auth-submit" type="submit">Salvar episódio</button>
      </form>
      <h4>Cadastro em lote (vários episódios)</h4>
      <p>Selecione o anime acima e cole uma linha por episódio no formato: número | título | URL HTTPS opcional. Exemplo: 1 | Episódio piloto | https://...</p>
      <label for="adminEpisodesBulk">Lista de episódios</label><textarea id="adminEpisodesBulk" rows="6" placeholder="1 | Episódio 1&#10;2 | Episódio 2"></textarea>
      <button class="primary-button auth-submit" type="button" id="saveEpisodesBulk">Salvar todos como rascunho</button>
      <p class="auth-message" id="bulkEpisodesMessage" role="status"></p>
      <hr class="admin-divider">
      <h3>Registrar fonte e licença</h3>
      <p>Use somente autorização real do titular. Informar a fonte ou dar créditos não substitui uma licença.</p>
      <form id="rightsAdminForm" class="auth-form">
        <label for="rightsAnime">Anime</label><select id="rightsAnime" required></select>
        <label for="rightsSourceName">Nome da fonte</label><input id="rightsSourceName" required maxlength="160" placeholder="Ex.: Canal oficial da distribuidora">
        <label for="rightsSourceUrl">Link da fonte</label><input id="rightsSourceUrl" type="url" required placeholder="https://...">
        <label for="rightsHolder">Titular dos direitos</label><input id="rightsHolder" maxlength="160" placeholder="Estúdio, distribuidora ou licenciante">
        <label for="rightsStatus">Situação da licença</label><select id="rightsStatus"><option value="pending">Pendente de autorização</option><option value="authorized">Autorização obtida e comprovada</option><option value="denied">Não autorizado</option></select>
        <label for="rightsEvidence">Link do contrato/autorização (obrigatório se autorizado)</label><input id="rightsEvidence" type="url" placeholder="https://...">
        <label for="rightsTerritory">Território</label><input id="rightsTerritory" value="Brasil" maxlength="100">
        <label for="rightsNotes">Observações</label><textarea id="rightsNotes" rows="2"></textarea>
        <button class="primary-button auth-submit" type="submit">Salvar fonte e licença</button>
      </form>
      <hr class="admin-divider">
      <h3>Inscrições de criadores</h3>
      <button class="primary-button auth-submit" type="button" id="refreshCreatorSubmissions">Atualizar inscrições</button>
      <div id="creatorAdminList" class="creator-submission-list"></div>
    `;
    document.body.appendChild(panel);
    document.getElementById("closeAdmin").addEventListener("click",()=>panel.close());
    document.getElementById("animeAdminForm").addEventListener("submit",saveAdminAnime);
    document.getElementById("episodeAdminForm").addEventListener("submit",saveAdminEpisode);
    document.getElementById("saveEpisodesBulk").addEventListener("click",saveAdminEpisodesBulk);
    document.getElementById("rightsAdminForm").addEventListener("submit",saveAdminRightsSource);
    document.getElementById("enrichAnimeButton").addEventListener("click",enrichAnimeMetadata);
    document.getElementById('refreshCreatorSubmissions').addEventListener('click',loadCreatorSubmissionsForAdmin);
  }
  await fillAdminAnimeSelect();
  await loadCreatorSubmissionsForAdmin();
  panel.showModal();
}
async function loadMyCreatorSubmissions(){
  const list=document.getElementById('myCreatorSubmissions');
  if(!list||!currentUser)return;
  list.textContent='Carregando...';
  const result=await client.from('creator_submissions').select('work_title,status,created_at').eq('user_id',currentUser.id).order('created_at',{ascending:false});
  if(result.error){list.textContent='Erro ao carregar: '+result.error.message;return;}
  if(!result.data||!result.data.length){list.textContent='Você ainda não enviou nenhuma obra.';return;}
  list.innerHTML=result.data.map(x=>'<p>'+escapeHtml(x.work_title)+' — '+({pending:'Em análise',approved:'Aprovada',rejected:'Não aprovada'}[x.status]||x.status)+'</p>').join('');
}
async function submitCreatorWork(event){
  event.preventDefault();
  const msg=document.getElementById('creatorFormMessage');
  if(!currentUser){msg.textContent='Entre na sua conta para enviar uma obra.';return;}
  const val=id=>document.getElementById(id).value.trim();
  const work=val('creatorWorkUrl'), portfolio=val('creatorPortfolioUrl');
  if(!work.startsWith('https://')||(portfolio&&!portfolio.startsWith('https://'))){msg.textContent='Use links HTTPS válidos.';return;}
  const payload={user_id:currentUser.id,creator_name:val('creatorName'),contact_email:val('creatorEmail'),work_title:val('creatorWorkTitle'),work_description:val('creatorWorkDescription'),portfolio_url:portfolio||null,work_url:work,rights_evidence_url:val('creatorRightsEvidenceUrl')||null,rights_confirmed:document.getElementById('creatorRightsConfirmed').checked,status:'pending'};
  if(!payload.rights_confirmed){msg.textContent='Confirme que possui os direitos necessários.';return;}
  const result=await client.from('creator_submissions').insert(payload);
  if(result.error){msg.textContent='Não foi possível enviar: '+result.error.message;return;}
  msg.textContent='Obra enviada para análise. Ela não será publicada automaticamente.';
  event.target.reset();await loadMyCreatorSubmissions();
}
async function loadCreatorSubmissionsForAdmin(){
 const list=document.getElementById('creatorAdminList');if(!list)return;
 list.textContent='Carregando inscrições...';
 const result=await client.from('creator_submissions').select('id,creator_name,contact_email,work_title,work_description,work_url,rights_evidence_url,status').order('created_at',{ascending:false}).limit(100);
 if(result.error){list.textContent='Erro: '+result.error.message;return;}
 if(!result.data||!result.data.length){list.textContent='Nenhuma obra enviada ainda.';return;}
 list.innerHTML=result.data.map(x=>'<article class="creator-review-card"><strong>'+escapeHtml(x.work_title)+'</strong><p>'+escapeHtml(x.creator_name)+' · '+escapeHtml(x.contact_email)+'</p><p>'+escapeHtml(x.work_description)+'</p><p><a href="'+escapeAttr(x.work_url)+'" target="_blank" rel="noopener noreferrer">Abrir obra ↗</a></p>'+(x.rights_evidence_url?'<p><a href="'+escapeAttr(x.rights_evidence_url)+'" target="_blank" rel="noopener noreferrer">Ver comprovação de direitos ↗</a></p>':'<p>Comprovação de direitos não anexada; solicitar antes de aprovar.</p>')+(x.status==='pending'?'<button type="button" data-review="approved" data-id="'+escapeAttr(x.id)+'">Aprovar</button> <button type="button" data-review="rejected" data-id="'+escapeAttr(x.id)+'">Rejeitar</button>':'<small>Status: '+escapeHtml(x.status)+'</small>')+'</article>').join('');
 list.querySelectorAll('[data-review]').forEach(b=>b.addEventListener('click',async()=>{const r=await client.from('creator_submissions').update({status:b.dataset.review}).eq('id',b.dataset.id);if(r.error){alert(r.error.message);return;}loadCreatorSubmissionsForAdmin();}));
}
function normalizeAnimeTitle(value){
  return String(value||"").normalize("NFKD").replace(/[\\u0300-\\u036f]/g,"").toLocaleLowerCase("en").replace(/[^a-z0-9]/g,"");
}
function animeTitleVariants(value){
  const original=String(value||"").trim();
  const variants=[original];
  const withoutEdition=original
    .replace(/\\s*\\((?:dublado|legendado|cl[aá]ssico|tv|ova|ona|special|movie|filme)[^)]*\\)/ig,"")
    .replace(/\\s+(?:dublado|legendado|cl[aá]ssico)$/i,"")
    .replace(/[!?.,:;]+$/,"").trim();
  if(withoutEdition&&withoutEdition!==original)variants.push(withoutEdition);
  const beforeSubtitle=withoutEdition.split(/\\s*[:：]\\s*/)[0].trim();
  if(beforeSubtitle&&beforeSubtitle.length>=5&&beforeSubtitle!==withoutEdition)variants.push(beforeSubtitle);
  return [...new Set(variants.map(normalizeAnimeTitle).filter(Boolean))];
}
function animeTitleSimilarity(a,b){
  if(!a||!b)return 0;
  if(a===b)return 1;
  if(Math.min(a.length,b.length)<7)return 0;
  const previous=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    let diagonal=previous[0]; previous[0]=i;
    for(let j=1;j<=b.length;j++){
      const above=previous[j];
      previous[j]=Math.min(previous[j]+1,previous[j-1]+1,diagonal+(a[i-1]===b[j-1]?0:1));
      diagonal=above;
    }
  }
  return 1-previous[b.length]/Math.max(a.length,b.length);
}
async function searchKitsuAnime(title){
  try{
    const params=new URLSearchParams();
    params.set("filter[text]",title);
    params.set("page[limit]","20");
    params.set("include","categories");
    params.set("fields[anime]","titles,startDate,categories");
    params.set("fields[categories]","title");
    let response=await fetch("https://kitsu.io/api/edge/anime?"+params.toString(),{
      headers:{Accept:"application/vnd.api+json"}
    });
    if(response.status===429){
      await new Promise(resolve=>setTimeout(resolve,2500));
      response=await fetch("https://kitsu.io/api/edge/anime?"+params.toString(),{
        headers:{Accept:"application/vnd.api+json"}
      });
    }
    if(!response.ok)return null;
    const payload=await response.json();
    const targets=animeTitleVariants(title);
    let best=null,bestScore=0;
    for(const item of payload.data||[]){
      const attrs=item.attributes||{};
      const names=[attrs.titles?.en,attrs.titles?.en_jp,attrs.titles?.ja_jp,...(attrs.abbreviatedTitles||[])].filter(Boolean);
      for(const name of names){
        const candidate=normalizeAnimeTitle(name);
        const exact=targets.includes(candidate);
        const score=exact?1:Math.max(...targets.map(target=>animeTitleSimilarity(target,candidate)));
        if(score>bestScore){bestScore=score;best=item;}
      }
    }
    if(!best||bestScore<0.92)return null;
    const included=new Map((payload.included||[])
      .filter(item=>item.type==="categories")
      .map(item=>[String(item.id),item.attributes?.title])
      .filter(entry=>entry[1]));
    const categoryIds=best.relationships?.categories?.data||[];
    const genres=[...new Set(categoryIds.map(item=>included.get(String(item.id))).filter(Boolean))];
    const date=best.attributes?.startDate||"";
    const year=/^\d{4}/.test(date)?Number(date.slice(0,4)):null;
    return {genres,year};
  }catch(error){
    return null;
  }
}
async function enrichAnimeMetadata(){
  const button=document.getElementById("enrichAnimeButton");
  const progress=document.getElementById("enrichProgress");
  if(!isPlatformAdmin||!currentUser){progress.textContent="Entre com a conta administradora para continuar.";return;}
  button.disabled=true;
  button.textContent="Processando catálogo...";
  let updated=0,notFound=0,failed=0,processed=0;
  const errors=[];
  try{
    progress.textContent="Carregando todos os animes cadastrados...";
    const {data:allAnime,error:loadError}=await client.from("anime")
      .select("id,title,genres,release_year").order("title");
    if(loadError)throw new Error("Não foi possível carregar os animes: "+loadError.message);
    const pending=(allAnime||[]).filter(a=>/^[0-9a-f-]{36}$/i.test(String(a.id))&&
      ((!Array.isArray(a.genres)||!a.genres.length)||!a.release_year));
    if(!pending.length){
      progress.textContent="Todos os animes cadastrados já têm gêneros e ano preenchidos.";
      return;
    }
    const queryFields='title { romaji english native } synonyms genres startDate { year }';
    for(let offset=0;offset<pending.length;offset+=5){
      const batch=pending.slice(offset,offset+5);
      progress.textContent="Consultando AniList: "+Math.min(offset+batch.length,pending.length)+"/"+pending.length+" animes...";
      const aliases=batch.map((anime,index)=>
        "a"+index+": Page(perPage: 10) { media(search: "+JSON.stringify(anime.title)+", type: ANIME, isAdult: false) { "+queryFields+" } }"
      ).join("\n");
      let payload;
      try{
        let response=null;
        for(let attempt=0;attempt<4;attempt++){
          response=await fetch("https://graphql.anilist.co",{
            method:"POST",
            headers:{"Content-Type":"application/json","Accept":"application/json"},
            body:JSON.stringify({query:"query { "+aliases+" }"})
          });
          if(response.status!==429)break;
          const retryAfter=Number(response.headers.get("Retry-After"));
          const waitMs=Number.isFinite(retryAfter)&&retryAfter>0
            ?Math.max(5000,retryAfter*1000)
            :Math.min(60000,15000*Math.pow(2,attempt));
          progress.textContent="AniList pediu uma pausa. Retomando este grupo em "+Math.ceil(waitMs/1000)+" segundos...";
          await new Promise(resolve=>setTimeout(resolve,waitMs));
        }
        if(!response||!response.ok){
          if(response?.status===429)throw new Error("AniList manteve o limite de consultas (HTTP 429) após as tentativas automáticas.");
          throw new Error("AniList respondeu HTTP "+(response?.status||"sem resposta"));
        }
        payload=await response.json();
        if(payload.errors?.length)throw new Error(payload.errors[0].message||"Erro retornado pelo AniList.");
      }catch(error){
        failed+=batch.length;
        if(errors.length<3)errors.push(error.message||String(error));
        processed+=batch.length;
        continue;
      }
      const patches=[];
      for(let i=0;i<batch.length;i++){
        const anime=batch[i];
        const results=payload.data?.["a"+i]?.media||[];
        const targets=animeTitleVariants(anime.title);
        const namesFor=item=>[item.title?.romaji,item.title?.english,item.title?.native,...(item.synonyms||[])].filter(Boolean);
        let match=results.find(item=>namesFor(item).some(name=>targets.includes(normalizeAnimeTitle(name))));
        if(!match){
          let best=null,bestScore=0;
          for(const item of results){
            for(const name of namesFor(item)){
              const candidate=normalizeAnimeTitle(name);
              const score=Math.max(...targets.map(target=>animeTitleSimilarity(target,candidate)));
              if(score>bestScore){bestScore=score;best=item;}
            }
          }
          if(bestScore>=0.90)match=best;
        }
        let genres=Array.isArray(match?.genres)?match.genres.filter(Boolean):[];
        let year=match?.startDate?.year||null;
        if(!genres.length&&!year){
          progress.textContent="Buscando fonte alternativa (Kitsu): "+(processed+1)+"/"+pending.length+" — "+anime.title;
          const alternate=await searchKitsuAnime(anime.title);
          if(alternate){genres=alternate.genres||[];year=alternate.year||null;}
          await new Promise(resolve=>setTimeout(resolve,900));
        }
        const patch={};
        if((!Array.isArray(anime.genres)||!anime.genres.length)&&genres.length)patch.genres=genres;
        if(!anime.release_year&&year)patch.release_year=year;
        if(!Object.keys(patch).length){notFound++;processed++;continue;}
        patches.push({anime,patch});
      }
      for(let i=0;i<patches.length;i+=5){
        const group=patches.slice(i,i+5);
        const results=await Promise.all(group.map(async item=>{
          const {error}=await client.from("anime").update(item.patch).eq("id",item.anime.id);
          return {item,error};
        }));
        for(const result of results){
          processed++;
          if(result.error){
            failed++;
            if(errors.length<3)errors.push(result.item.anime.title+": Supabase: "+result.error.message);
          }else{
            Object.assign(result.item.anime,result.item.patch);
            const local=animeList.find(a=>String(a.id)===String(result.item.anime.id));
            if(local)Object.assign(local,result.item.patch);
            updated++;
          }
        }
      }
      if(offset+batch.length<pending.length)await new Promise(resolve=>setTimeout(resolve,3500));
    }
    progress.textContent="Catálogo concluído: "+updated+" atualizado(s), "+notFound+" sem correspondência e "+failed+" falha(s), de "+pending.length+" pendente(s)."+
      (errors.length?" Detalhes: "+errors.slice(0,3).join(" | "):"");
    await loadCatalog();render();
  }catch(error){
    progress.textContent="Não foi possível concluir: "+(error.message||String(error));
  }finally{
    button.disabled=false;
    button.textContent="Completar todo o catálogo";
  }
}
async function fillAdminAnimeSelect(){
  const select=document.getElementById("adminEpisodeAnime");if(!select)return;
  const {data,error}=await client.from("anime").select("id,title").order("title");
  select.innerHTML="";
  if(error||!data?.length){select.innerHTML='<option value="">Cadastre um anime primeiro</option>';return;}
  select.innerHTML=data.map(a=>'<option value="'+escapeAttr(a.id)+'">'+escapeHtml(a.title)+'</option>').join("");
  const rightsSelect=document.getElementById("rightsAnime");
  if(rightsSelect)rightsSelect.innerHTML=select.innerHTML;
}
async function saveAdminAnime(event){
  event.preventDefault();
  const message=document.getElementById("adminMessage");
  const genres=document.getElementById("adminAnimeGenres").value.split(",").map(x=>x.trim()).filter(Boolean);
  const payload={
    title:document.getElementById("adminAnimeTitle").value.trim(),
    synopsis:document.getElementById("adminAnimeSynopsis").value.trim()||null,
    cover_url:document.getElementById("adminAnimeCover").value.trim()||null,
    genres,release_year:Number(document.getElementById("adminAnimeYear").value)||null,
    status:document.getElementById("adminAnimeStatus").value,
    is_published:document.getElementById("adminAnimePublish").checked
  };
  const {error}=await client.from("anime").insert(payload);
  if(error){message.textContent="Erro ao salvar: "+error.message;return;}
  message.textContent="Anime cadastrado com sucesso!";
  event.target.reset();await fillAdminAnimeSelect();await loadCatalog();render();
}
async function saveAdminRightsSource(event){
  event.preventDefault();
  const status=document.getElementById("rightsStatus").value;
  const evidence=document.getElementById("rightsEvidence").value.trim();
  if(status==="authorized"&&!evidence){
    alert("Para marcar como autorizado, informe o link do contrato ou da autorização do titular.");
    return;
  }
  const payload={
    anime_id:document.getElementById("rightsAnime").value,
    source_name:document.getElementById("rightsSourceName").value.trim(),
    source_url:document.getElementById("rightsSourceUrl").value.trim(),
    rights_holder:document.getElementById("rightsHolder").value.trim()||null,
    license_status:status,
    permission_evidence_url:evidence||null,
    territory:document.getElementById("rightsTerritory").value.trim()||"Brasil",
    notes:document.getElementById("rightsNotes").value.trim()||null,
    verified_at:status==="authorized"?new Date().toISOString():null
  };
  const {error}=await client.from("anime_rights_sources").upsert(payload,{onConflict:"anime_id,source_url"});
  const message=document.getElementById("adminMessage");
  message.textContent=error?"Erro ao salvar fonte/licença: "+error.message:"Fonte e situação da licença salvas.";
  if(!error)event.target.reset();
}
async function saveAdminEpisodesBulk(){
  const message=document.getElementById("bulkEpisodesMessage");
  const animeId=document.getElementById("adminEpisodeAnime").value;
  const raw=document.getElementById("adminEpisodesBulk").value.trim();
  if(!animeId){message.textContent="Selecione o anime antes de continuar.";return;}
  if(!raw){message.textContent="Cole a lista de episódios.";return;}
  const rows=raw.split(/\r?\n/).map((line,index)=>{
    const parts=line.split("|").map(value=>value.trim());
    const number=Number(parts[0]);
    return {line:index+1,number,title:parts[1]||"",video_url:parts[2]||null};
  });
  const invalid=rows.find(row=>!Number.isInteger(row.number)||row.number<1||!row.title||
    (row.video_url&&!/^https:\/\//i.test(row.video_url)));
  if(invalid){message.textContent="Confira a linha "+invalid.line+": use número | título | URL HTTPS opcional.";return;}
  const seen=new Set();
  const repeated=rows.find(row=>seen.has(row.number)||!seen.add(row.number));
  if(repeated){message.textContent="O episódio "+repeated.number+" aparece mais de uma vez na lista. Deixe cada número apenas uma vez.";return;}
  const selected=document.getElementById("adminEpisodeAnime");
  const animeName=selected.options[selected.selectedIndex]?.textContent||"anime selecionado";
  if(!confirm("Salvar "+rows.length+" episódio(s) como rascunho em "+animeName+"?"))return;
  const button=document.getElementById("saveEpisodesBulk");button.disabled=true;
  message.textContent="Salvando "+rows.length+" episódio(s)...";
  const payload=rows.map(row=>({anime_id:animeId,season_number:Number(document.getElementById("adminEpisodeSeason").value)||1,episode_number:row.number,title:row.title,video_url:row.video_url}));
  const {error}=await client.from("episodes").upsert(payload,{onConflict:"anime_id,season_number,episode_number"});
  if(error){message.textContent="Não foi possível salvar: "+error.message;}
  else{message.textContent=rows.length+" episódio(s) inseridos/atualizados como rascunho para "+animeName+".";document.getElementById("adminEpisodesBulk").value="";}
  button.disabled=false;
}
async function saveAdminEpisode(event){
  event.preventDefault();
  const message=document.getElementById("adminMessage");
  const animeId=document.getElementById("adminEpisodeAnime").value;
  const shouldPublish=document.getElementById("adminEpisodePublish").checked;
  if(shouldPublish){
    const {data:rights,error:rightsError}=await client.from("anime_rights_sources")
      .select("id")
      .eq("anime_id",animeId)
      .eq("license_status","authorized")
      .not("permission_evidence_url","is",null)
      .or("territory.ilike.%Brasil%,territory.ilike.%Mundial%,territory.ilike.%Worldwide%")
      .limit(1);
    if(rightsError){
      message.textContent="Não foi possível conferir a autorização. O episódio não foi publicado.";
      console.warn("Falha ao conferir licença:",rightsError.message);
      return;
    }
    if(!rights?.length){
      message.textContent="Publicação bloqueada: registre primeiro uma autorização documentada válida para o Brasil ou mundial.";
      return;
    }
  }
  const payload={
    anime_id:animeId,
    season_number:Number(document.getElementById("adminEpisodeSeason").value),
    episode_number:Number(document.getElementById("adminEpisodeNumber").value),
    title:document.getElementById("adminEpisodeTitle").value.trim(),
    video_url:document.getElementById("adminEpisodeVideo").value.trim()||null,
    is_published:shouldPublish
  };
  const {error}=await client.from("episodes").insert(payload);
  message.textContent=error?"Erro ao salvar episódio: "+error.message:(shouldPublish?"Episódio cadastrado e publicado.":"Episódio salvo como rascunho. Ainda não aparece ao público.");
  if(!error)event.target.reset();
}

search.addEventListener("input",render);filter.addEventListener("change",render);
$("#closeDialog").addEventListener("click",()=>detailsDialog.close());
$("#loginButton").addEventListener("click",(event)=>{
  event.preventDefault();
  if(currentUser){
    $("#authForm").hidden=true;$("#authSwitch").hidden=true;
    $("#authHeading").textContent="Sua conta";$("#authMessage").textContent=currentUser.email||"";
    try { if(!loginDialog.open && typeof loginDialog.showModal==="function") loginDialog.showModal(); else loginDialog.setAttribute("open",""); }
    catch(error){ loginDialog.setAttribute("open",""); }
  } else openAuth();
});
$("#closeLogin").addEventListener("click",()=>loginDialog.close());
$("#authForm").addEventListener("submit",handleAuth);
window.animeFlixReady = true;
$("#logoutButton").addEventListener("click",logout);
const creatorForm=document.getElementById('creatorSubmissionForm');if(creatorForm)creatorForm.addEventListener('submit',submitCreatorWork);
const creatorOpen=document.getElementById('openCreatorForm');if(creatorOpen)creatorOpen.addEventListener('click',()=>{if(!currentUser){openAuth();return;}const d=document.getElementById('creatorDialog');if(d&&!d.open)d.showModal();loadMyCreatorSubmissions();});
const creatorClose=document.getElementById('closeCreatorDialog');if(creatorClose)creatorClose.addEventListener('click',()=>document.getElementById('creatorDialog').close());
// Mantém a interface sincronizada com a sessão persistida do Supabase.
client.auth.onAuthStateChange((event,session)=>{
  // Só uma sessão válida ou um logout explícito pode alterar o usuário atual.
  const sessionUser=session?.user||null;
  if(sessionUser) currentUser=sessionUser;
  else if(event==="SIGNED_OUT") currentUser=null;
  else if(!currentUser) currentUser=null;
  updateAccountUI();
  setTimeout(()=>{refreshAdminAccess();loadFavorites();},0);
});
$("#year").textContent=new Date().getFullYear();
(async()=>{await refreshUser();await loadCatalog();render();})();

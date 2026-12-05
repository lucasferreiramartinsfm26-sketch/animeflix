// AnimeFlix - conexão com Supabase
const SUPABASE_URL = "https://bvlxnbqzhxkqfrynqiib.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_pxVXOVNxB7XYK_dTR95lLg_hvRIbd1u";
const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const demoAnime = [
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

const $ = (selector) => document.querySelector(selector);
const grid=$("#animeGrid"), search=$("#searchInput"), filter=$("#genreFilter");
const count=$("#resultCount"), empty=$("#emptyState"), detailsDialog=$("#animeDialog"), loginDialog=$("#loginDialog");

function render(){
  const term=search.value.trim().toLocaleLowerCase("pt-BR"), genre=filter.value;
  const items=animeList.filter(a=>(a.title||"").toLocaleLowerCase("pt-BR").includes(term)&&(!genre||(a.genres||[a.genre]).includes(genre)));
  count.textContent=items.length+" título(s)";
  empty.hidden=items.length>0;
  grid.innerHTML=items.map(a=>{
    const id=a.id, title=escapeHtml(a.title), category=escapeHtml((a.genres||[a.genre||"Anime"]).join(" · "));
    const year=a.release_year||a.year||"Anime";
    const description=escapeHtml(a.synopsis||a.description||"Conheça este título no AnimeFlix.");
    const cover=a.cover_url;
    const art=cover?'<img class="poster-image" src="'+escapeAttr(cover)+'" alt="Capa de '+title+'" loading="lazy">':'<span>'+escapeHtml((a.symbol||a.title?.[0]||"A"))+'</span>';
    const favorite=favoriteIds.has(id);
    return '<article class="anime-card"><div class="poster" style="--c1:#47306f;--c2:#35a99f">'+art+'</div><div class="card-body"><span class="card-meta">'+category.toUpperCase()+' · '+year+'</span><h3>'+title+'</h3><p>'+description+'</p><div class="card-actions"><button class="details-button" data-details="'+escapeAttr(id)+'">Ver detalhes</button>'+(currentUser&&/^[0-9a-f-]{36}$/i.test(String(id))?'<button class="favorite-button '+(favorite?'is-favorite':'')+'" data-favorite="'+escapeAttr(id)+'" aria-label="'+(favorite?'Remover dos':'Adicionar aos')+' favoritos">'+(favorite?'♥':'♡')+'</button>':'')+'</div></div></article>';
  }).join("");
  grid.querySelectorAll("[data-details]").forEach(b=>b.addEventListener("click",()=>showDetails(b.dataset.details)));
  grid.querySelectorAll("[data-favorite]").forEach(b=>b.addEventListener("click",()=>toggleFavorite(b.dataset.favorite)));
}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function escapeAttr(value){return escapeHtml(value);}
function showDetails(id){
  const a=animeList.find(item=>String(item.id)===String(id)); if(!a)return;
  $("#dialogGenre").textContent=(a.genres||[a.genre||"Anime"]).join(" · ")+" · "+(a.release_year||a.year||"");
  $("#dialogTitle").textContent=a.title;
  $("#dialogDescription").textContent=a.synopsis||a.description||"";
  detailsDialog.showModal();
}
async function loadCatalog(){
  const {data,error}=await client.from("anime").select("id,title,synopsis,cover_url,banner_url,genres,release_year,status").eq("is_published",true).order("created_at",{ascending:false});
  if(error){console.warn("Catálogo remoto indisponível; usando catálogo demonstrativo.",error.message);return;}
  if(data&&data.length)animeList=data;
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
function openAuth(){setAuthMode("login");$("#authMessage").textContent="";loginDialog.showModal();}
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
      const {error}=await client.auth.signInWithPassword({email,password});if(error)throw error;
    }
    $("#authMessage").textContent="Conta conectada com sucesso!";
    await refreshUser();
    setTimeout(()=>loginDialog.close(),700);
  }catch(error){$("#authMessage").textContent=error.message||"Não foi possível concluir. Confira os dados e tente novamente.";}
  finally{submit.disabled=false;submit.textContent=authMode==="signup"?"Criar conta":"Entrar";}
}
async function refreshUser(){
  const {data}=await client.auth.getUser();currentUser=data.user||null;
  if(currentUser){await client.from("profiles").upsert({id:currentUser.id,display_name:currentUser.user_metadata?.display_name||null},{onConflict:"id"});}
  $("#loginButton").textContent=currentUser?"Minha conta":"Entrar";
  $("#authForm").hidden=!!currentUser;$("#authSwitch").hidden=!!currentUser;
  $("#logoutButton").hidden=!currentUser;
  if(currentUser){$("#authHeading").textContent="Olá! Sua conta está conectada.";$("#authMessage").textContent=currentUser.email||"";}
  await loadFavorites();
}
async function logout(){
  const {error}=await client.auth.signOut();
  if(error){$("#authMessage").textContent=error.message;return;}
  currentUser=null;favoriteIds.clear();$("#authForm").hidden=false;$("#authSwitch").hidden=false;$("#authMessage").textContent="Você saiu da sua conta.";
  await refreshUser();
}
search.addEventListener("input",render);filter.addEventListener("change",render);
$("#closeDialog").addEventListener("click",()=>detailsDialog.close());
$("#loginButton").addEventListener("click",()=>{if(currentUser){loginDialog.showModal();$("#authForm").hidden=true;$("#authSwitch").hidden=true;$("#authHeading").textContent="Sua conta";$("#authMessage").textContent=currentUser.email||"";}else openAuth();});
$("#closeLogin").addEventListener("click",()=>loginDialog.close());
$("#authForm").addEventListener("submit",handleAuth);
$("#logoutButton").addEventListener("click",logout);
client.auth.onAuthStateChange(()=>{refreshUser();});
$("#year").textContent=new Date().getFullYear();
(async()=>{await loadCatalog();await refreshUser();render();})();

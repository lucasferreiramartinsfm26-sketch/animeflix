const animeList = [
  {id:1,title:"Crônicas de Aether",genre:"Fantasia",year:2025,description:"Uma jornada por reinos flutuantes onde jovens guardiões descobrem poderes antigos.",symbol:"A",colors:["#47306f","#d66d9d"]},
  {id:2,title:" além do Horizonte".trim(),genre:"Aventura",year:2024,description:"Uma equipe improvável parte em busca de uma cidade que aparece apenas ao amanhecer.",symbol:"H",colors:["#174d68","#42b7bb"]},
  {id:3,title:"Código Estelar",genre:"Ficção científica",year:2026,description:"Em uma estação distante, uma mensagem misteriosa muda o destino da tripulação.",symbol:"星",colors:["#172d61","#7868d8"]},
  {id:4,title:"Lâmina do Crepúsculo",genre:"Ação",year:2025,description:"Uma aprendiz precisa proteger sua vila quando antigas sombras despertam.",symbol:"刃",colors:["#713c35","#d68a52"]},
  {id:5,title:"Jardim das Nuvens",genre:"Fantasia",year:2023,description:"Dois amigos encontram um jardim secreto acima das nuvens e seus habitantes.",symbol:"雲",colors:["#326b70","#91c8b6"]},
  {id:6,title:"Rota dos Sete Mares",genre:"Aventura",year:2024,description:"Uma navegadora cruza mares desconhecidos atrás de pistas sobre sua família.",symbol:"海",colors:["#17436f","#54a7d5"]}
];
const grid=document.querySelector("#animeGrid"),search=document.querySelector("#searchInput"),filter=document.querySelector("#genreFilter"),count=document.querySelector("#resultCount"),empty=document.querySelector("#emptyState"),dialog=document.querySelector("#animeDialog");
function render(){
 const term=search.value.trim().toLocaleLowerCase("pt-BR"),genre=filter.value;
 const items=animeList.filter(a=>a.title.toLocaleLowerCase("pt-BR").includes(term)&&(!genre||a.genre===genre));
 count.textContent=items.length+" título(s)";empty.hidden=items.length>0;
 grid.innerHTML=items.map(a=>`<article class="anime-card"><div class="poster" style="--c1:${a.colors[0]};--c2:${a.colors[1]}"><span>${a.symbol}</span></div><div class="card-body"><span class="card-meta">${a.genre.toUpperCase()} · ${a.year}</span><h3>${a.title}</h3><p>${a.description}</p><button class="details-button" data-id="${a.id}">Ver detalhes</button></div></article>`).join("");
 grid.querySelectorAll("[data-id]").forEach(button=>button.addEventListener("click",()=>showDetails(Number(button.dataset.id))));
}
function showDetails(id){const a=animeList.find(item=>item.id===id);if(!a)return;document.querySelector("#dialogGenre").textContent=a.genre+" · "+a.year;document.querySelector("#dialogTitle").textContent=a.title;document.querySelector("#dialogDescription").textContent=a.description;dialog.showModal();}
search.addEventListener("input",render);filter.addEventListener("change",render);
document.querySelector("#closeDialog").addEventListener("click",()=>dialog.close());
document.querySelector("#loginButton").addEventListener("click",()=>document.querySelector("#loginDialog").showModal());
document.querySelector("#closeLogin").addEventListener("click",()=>document.querySelector("#loginDialog").close());
document.querySelector("#year").textContent=new Date().getFullYear();render();
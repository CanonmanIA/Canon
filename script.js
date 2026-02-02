// Comportement pour index.html et results.html
(function(){
  // Utilitaires
  function qs(id){ return document.getElementById(id) }
  function randInt(min,max){ return Math.floor(Math.random()*(max-min+1))+min }

  // ROUTING SIMPLE: détecte page par présence d'éléments
  if (qs('face')) {
    // PAGE PRINCIPALE
    const face = qs('face')
    const canonBtn = qs('canonBtn')
    const iaBtn = qs('iaBtn')
    const countEl = qs('count')

    let votes = Number(sessionStorage.getItem('canon_votes')) || 0
    countEl.textContent = String(votes)

    async function fetchFace(){
      // Utilise randomuser.me pour obtenir une image "femme"
      try {
        const res = await fetch('https://randomuser.me/api/?gender=female&inc=picture&noinfo')
        const j = await res.json()
        const url = j.results[0].picture.large
        // Ajoute cachebust pour forcer rechargement
        face.src = url + '?cb=' + Date.now()
      } catch(e){
        // en cas d'erreur, affiche image de secours (data URL ou image locale)
        face.src = 'https://via.placeholder.com/280x320.png?text=Erreur+chargement'
      }
    }

    function registerVote(kind){
      // kind = 'canon' | 'ia' (pour futur usage)
      votes++
      sessionStorage.setItem('canon_votes', String(votes))
      countEl.textContent = String(votes)

      if (votes >= 20) {
        // reset du compteur de session (on peut garder si souhaité)
        sessionStorage.removeItem('canon_votes')
        // redirige vers page de résultats
        location.href = 'results.html'
        return
      }
      // charger une nouvelle image
      fetchFace()
    }

    // Event listeners
    canonBtn.addEventListener('click', ()=> registerVote('canon'))
    iaBtn.addEventListener('click', ()=> registerVote('ia'))

    // chargement initial
    fetchFace()
  }

  else if (qs('score')) {
    // PAGE RESULTATS
    const scoreEl = qs('score')
    const nameIn = qs('name')
    const saveBtn = qs('saveBtn')
    const leaderboardEl = qs('leaderboard')
    const playAgain = qs('playAgain')
    const clearBoard = qs('clearBoard')

    // Générer score aléatoire entre 62 et 99
    const score = randInt(62,99)
    scoreEl.textContent = score + '%'

    function readBoard(){
      try {
        return JSON.parse(localStorage.getItem('canon_leaderboard') || '[]')
      } catch(e){ return [] }
    }
    function writeBoard(arr){
      localStorage.setItem('canon_leaderboard', JSON.stringify(arr))
    }
    function renderBoard(){
      const arr = readBoard().slice(0,5)
      leaderboardEl.innerHTML = ''
      if (arr.length === 0) {
        leaderboardEl.innerHTML = '<li>Pas encore de joueurs</li>'
        return
      }
      arr.forEach((it)=>{
        const d = new Date(it.date)
        const time = d.toLocaleDateString() + ' ' + d.toLocaleTimeString()
        const li = document.createElement('li')
        li.textContent = `${it.name} — ${it.score}% — ${time}`
        leaderboardEl.appendChild(li)
      })
    }

    saveBtn.addEventListener('click', ()=>{
      const name = (nameIn.value || 'Anonyme').trim().slice(0,30)
      const board = readBoard()
      board.push({ name, score, date: Date.now() })
      // trier par score desc, si égal, date asc (plus récent en tête ? ici on met score desc puis date asc)
      board.sort((a,b)=>{
        if (b.score !== a.score) return b.score - a.score
        return a.date - b.date
      })
      writeBoard(board)
      renderBoard()
      // désactiver bouton pour éviter doublons
      saveBtn.disabled = true
      nameIn.disabled = true
    })

    playAgain.addEventListener('click', ()=>{
      // remet compteur à zéro et retourne à l'accueil
      sessionStorage.removeItem('canon_votes')
      location.href = 'index.html'
    })

    clearBoard.addEventListener('click', ()=>{
      if (!confirm('Supprimer tout le classement ?')) return
      localStorage.removeItem('canon_leaderboard')
      renderBoard()
    })

    // Affichage initial du classement
    renderBoard()
  }

})();
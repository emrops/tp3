const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get("username");

const bienvenue = document.getElementById("bienvenue");

if (!username) {
  window.location.href = "login.html";
} else {
  bienvenue.textContent = `Bienvenue, ${username} !`;
}

const chargement = document.getElementById("chargement");
const liste = document.getElementById("liste");
const compteur = document.getElementById("compteur");
const message = document.getElementById("message");
const formTache = document.getElementById("form-tache");
const nouvelleTacheInput = document.getElementById("nouvelle-tache");

let taches = [];
let filtreActuel = "toutes";

async function chargerTaches() {
  try {
    const reponse = await fetch("data/taches.json");
    if (!reponse.ok) {
      throw new Error("Impossible de charger les tâches.");
    }
    taches = await reponse.json();
    afficherTaches();
  } catch (erreur) {
    message.textContent = "Impossible de charger les tâches.";
  } finally {
    chargement.hidden = true;
  }
}

function afficherTaches() {
  liste.innerHTML = "";
  const tachesAffichees = taches.filter(tache => {
    if (filtreActuel === "afaire") {
      return !tache.terminee;
    }
    if (filtreActuel === "terminees") {
      return tache.terminee;
    }
    return true;
  });
  tachesAffichees.forEach(tache => {
    const li = document.createElement("li");
    const caseACocher = document.createElement("input");
    caseACocher.type = "checkbox";
    caseACocher.checked = tache.terminee;
    caseACocher.dataset.index = taches.indexOf(tache);
    const span = document.createElement("span");
    span.textContent = tache.texte;
    if (tache.terminee) {
      li.classList.add("terminee");
    }
    li.appendChild(caseACocher);
    li.appendChild(span);
    liste.appendChild(li);
  });
  const nbTerminees = taches.reduce((total, t) => total + (t.terminee ? 1 : 0), 0);
  compteur.textContent = `${nbTerminees} tâche(s) terminée(s) sur ${taches.length}`;
}

formTache.addEventListener("submit", (e) => {
  e.preventDefault();
  const texte = nouvelleTacheInput.value.trim();
  if (!texte) {
    return;
  }
  const existe = taches.find(tache => tache.texte.toUpperCase() === texte.toUpperCase());
  if (existe) {
    message.classList.add("erreur");
    message.textContent = "Cette tâche existe déjà.";
    return;
  }
  taches.push({ texte: texte, terminee: false });
  nouvelleTacheInput.value = "";
  afficherTaches();
  message.classList.remove("erreur");
  message.textContent = "Tâche ajoutée ✔";
  setTimeout(() => {
    message.textContent = "";
  }, 2000);
});

liste.addEventListener("change", (e) => {
  if (e.target.type === "checkbox") {
    const index = Number(e.target.dataset.index);
    taches[index].terminee = e.target.checked;
    afficherTaches();
  }
});

document.querySelectorAll(".filtre").forEach(boutonFiltre => {
  boutonFiltre.addEventListener("click", () => {
    filtreActuel = boutonFiltre.dataset.filtre;
    document.querySelectorAll(".filtre").forEach(b => b.classList.remove("actif"));
    boutonFiltre.classList.add("actif");
    afficherTaches();
  });
});

chargerTaches();
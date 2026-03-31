/* =========================================
   État de l'application
   ========================================= */
const state = {
  taches: [],
  prochainId: 1,
  filtre: 'tous',
};

/* =========================================
   Persistance — LocalStorage
   ========================================= */
function chargerDepuisStorage() {
  const donnees = localStorage.getItem('todolist');
  if (!donnees) return;

  const parsed = JSON.parse(donnees);
  state.taches     = parsed.taches     || [];
  state.prochainId = parsed.prochainId || 1;
}

function sauvegarderStorage() {
  localStorage.setItem('todolist', JSON.stringify({
    taches:     state.taches,
    prochainId: state.prochainId,
  }));
}

/* =========================================
   Composants DOM — construction des éléments
   ========================================= */

/**
 * Crée le <li> en mode lecture pour une tâche.
 * @param {object} tache
 * @returns {HTMLLIElement}
 */
function creerItemLecture(tache) {
  const li = document.createElement('li');
  li.className = 'task-item' + (tache.terminee ? ' done' : '');

  const checkbox = document.createElement('input');
  checkbox.type    = 'checkbox';
  checkbox.checked = tache.terminee;
  checkbox.setAttribute('aria-label', 'Marquer comme terminée');
  checkbox.addEventListener('change', () => toggleTerminee(tache.id));

  const span = document.createElement('span');
  span.className   = 'task-text';
  span.textContent = tache.texte;

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const btnModifier = creerBouton('Modifier', 'btn btn--warning', () => activerEdition(tache.id));
  const btnSupprimer = creerBouton('Supprimer', 'btn btn--danger', () => supprimerTache(tache.id));

  actions.appendChild(btnModifier);
  actions.appendChild(btnSupprimer);

  li.appendChild(checkbox);
  li.appendChild(span);
  li.appendChild(actions);

  return li;
}

/**
 * Crée le <li> en mode édition pour une tâche.
 * @param {object} tache
 * @returns {HTMLLIElement}
 */
function creerItemEdition(tache) {
  const li = document.createElement('li');
  li.className = 'task-item';

  const input = document.createElement('input');
  input.type      = 'text';
  input.className = 'edit-input';
  input.value     = tache.texte;
  input.setAttribute('aria-label', 'Modifier la tâche');
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sauvegarderEdition(tache.id, input.value);
  });

  const btnSauvegarder = creerBouton('Sauvegarder', 'btn btn--success', () => {
    sauvegarderEdition(tache.id, input.value);
  });

  li.appendChild(input);
  li.appendChild(btnSauvegarder);

  return li;
}

/**
 * Fabrique un bouton avec un texte, une classe et un handler.
 * @param {string}   texte
 * @param {string}   className
 * @param {Function} onClick
 * @returns {HTMLButtonElement}
 */
function creerBouton(texte, className, onClick) {
  const btn = document.createElement('button');
  btn.className   = className;
  btn.textContent = texte;
  btn.addEventListener('click', onClick);
  return btn;
}

/* =========================================
   Rendu
   ========================================= */
function render() {
  const liste = document.getElementById('taskList');
  const msg   = document.getElementById('emptyMsg');

  const visibles = filtrerTaches();

  liste.innerHTML = '';
  msg.style.display = visibles.length === 0 ? 'block' : 'none';

  visibles.forEach((tache) => {
    const li = tache.enEdition ? creerItemEdition(tache) : creerItemLecture(tache);
    liste.appendChild(li);
  });

  // Focus automatique sur le champ d'édition si besoin
  const editInput = liste.querySelector('.edit-input');
  if (editInput) editInput.focus();
}

/* =========================================
   Filtrage
   ========================================= */
function filtrerTaches() {
  return state.taches.filter((t) => {
    if (state.filtre === 'actifs')   return !t.terminee;
    if (state.filtre === 'termines') return  t.terminee;
    return true;
  });
}

/* =========================================
   Actions
   ========================================= */
function ajouterTache() {
  const input = document.getElementById('taskInput');
  const texte = input.value.trim();
  if (!texte) return;

  state.taches.push({
    id:        state.prochainId++,
    texte,
    terminee:  false,
    enEdition: false,
  });

  input.value = '';
  sauvegarderStorage();
  render();
}

function supprimerTache(id) {
  state.taches = state.taches.filter((t) => t.id !== id);
  sauvegarderStorage();
  render();
}

function activerEdition(id) {
  state.taches = state.taches.map((t) => ({ ...t, enEdition: t.id === id }));
  render();
}

function sauvegarderEdition(id, nouveauTexte) {
  const texte = nouveauTexte.trim();
  if (!texte) return;

  state.taches = state.taches.map((t) =>
    t.id === id ? { ...t, texte, enEdition: false } : t
  );

  sauvegarderStorage();
  render();
}

function toggleTerminee(id) {
  state.taches = state.taches.map((t) =>
    t.id === id ? { ...t, terminee: !t.terminee } : t
  );

  sauvegarderStorage();
  render();
}

function changerFiltre(filtre) {
  state.filtre = filtre;

  document.querySelectorAll('.btn--filter').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === filtre);
  });

  render();
}

/* =========================================
   Initialisation
   ========================================= */
function init() {
  chargerDepuisStorage();

  // Bouton Ajouter
  document.getElementById('addBtn').addEventListener('click', ajouterTache);

  // Touche Entrée dans le champ
  document.getElementById('taskInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') ajouterTache();
  });

  // Boutons de filtre
  document.querySelectorAll('.btn--filter').forEach((btn) => {
    btn.addEventListener('click', () => changerFiltre(btn.dataset.filter));
  });

  render();
}

init();

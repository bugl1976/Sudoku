/**
 * Classement partagé stocké dans Firestore (collection « scores »).
 * Dépend de firebase-app-compat et firebase-firestore-compat, chargés dans index.html.
 */
(() => {
  'use strict';

  const LEVELS = ['facile', 'moyen', 'difficile'];
  let db = null;

  function getDb() {
    if (db) return db;
    if (!window.firebase || !window.FIREBASE_CONFIG) {
      throw new Error('Firebase n\'est pas configuré.');
    }
    if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
    db = firebase.firestore();
    return db;
  }

  /** Enregistre un score. temps = secondes, niveau = 'facile' | 'moyen' | 'difficile'. */
  async function submitScore({ pseudo, niveau, temps }) {
    await getDb().collection('scores').add({
      pseudo,
      niveau,
      temps,
      date: firebase.firestore.FieldValue.serverTimestamp(),
    });
  }

  /** Retourne les meilleurs temps d'un niveau, du plus rapide au plus lent. */
  async function topScores(niveau, limit = 3) {
    const snap = await getDb()
      .collection('scores')
      .where('niveau', '==', niveau)
      .orderBy('temps', 'asc')
      .limit(limit)
      .get();
    return snap.docs.map((doc) => doc.data());
  }

  window.Scores = { LEVELS, submitScore, topScores };
})();

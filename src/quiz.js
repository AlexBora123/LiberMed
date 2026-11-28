// src/quiz.js - Sistem interactiv de rezolvare grile LiberMed

export function initQuiz(questions, storageKey = 'libermed_craiova_2026_cap1') {
  return {
    questions,
    currentIndex: 0,
    paletteOpen: false,
    filterMode: 'all', // 'all', 'correct', 'wrong', 'unanswered'
    
    // Per-question state: { [guid]: { selected: [indexes], submitted: boolean, isCorrect: boolean } }
    state: {},

    init() {
      // Restore progress from localStorage
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          this.state = parsed.state || {};
          if (typeof parsed.lastIndex === 'number' && parsed.lastIndex >= 0 && parsed.lastIndex < this.questions.length) {
            this.currentIndex = parsed.lastIndex;
          }
        }
      } catch (e) {
        console.warn('Could not restore quiz state:', e);
      }

      // Keyboard shortcuts
      window.addEventListener('keydown', (e) => {
        // If an input is focused, ignore
        if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

        if (e.key === 'ArrowRight' || e.key === 'PageDown') {
          e.preventDefault();
          this.next();
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          e.preventDefault();
          this.prev();
        } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
          const optIdx = parseInt(e.key, 10) - 1;
          if (optIdx < this.currentQuestion.answers.length && !this.isCurrentSubmitted) {
            e.preventDefault();
            this.toggleOption(optIdx);
          }
        } else if (['a', 'b', 'c', 'd', 'e'].includes(e.key.toLowerCase())) {
          const optIdx = e.key.toLowerCase().charCodeAt(0) - 97;
          if (optIdx < this.currentQuestion.answers.length && !this.isCurrentSubmitted) {
            e.preventDefault();
            this.toggleOption(optIdx);
          }
        } else if (e.key === 'Enter') {
          if (!this.isCurrentSubmitted && this.currentSelected.length > 0) {
            e.preventDefault();
            this.submitCurrent();
          } else if (this.isCurrentSubmitted && this.currentIndex < this.questions.length - 1) {
            e.preventDefault();
            this.next();
          }
        }
      });
    },

    save() {
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({
            state: this.state,
            lastIndex: this.currentIndex,
          })
        );
      } catch (e) {
        console.warn('Could not save quiz state:', e);
      }
    },

    get currentQuestion() {
      return this.questions[this.currentIndex] || this.questions[0];
    },

    get currentGuid() {
      return this.currentQuestion?.guid || String(this.currentIndex);
    },

    get isMultipleChoice() {
      // checkBox: true înseamnă complement multiplu
      return !!this.currentQuestion?.checkBox;
    },

    get hasOfficialKey() {
      // Verificăm dacă grila are răspunsuri corecte setate
      return this.currentQuestion?.answers?.some((a) => a.isCorrect === true);
    },

    get currentState() {
      if (!this.state[this.currentGuid]) {
        this.state[this.currentGuid] = {
          selected: [],
          submitted: false,
          isCorrect: null,
        };
      }
      return this.state[this.currentGuid];
    },

    get currentSelected() {
      return this.currentState.selected || [];
    },

    get isCurrentSubmitted() {
      return !!this.currentState.submitted;
    },

    get isCurrentCorrect() {
      return this.currentState.isCorrect;
    },

    toggleOption(index) {
      if (this.isCurrentSubmitted) return;

      const current = this.currentState;
      if (this.isMultipleChoice) {
        const found = current.selected.indexOf(index);
        if (found > -1) {
          current.selected.splice(found, 1);
        } else {
          current.selected.push(index);
          current.selected.sort((a, b) => a - b);
        }
      } else {
        // Complement simplu: doar o opțiune
        current.selected = [index];
      }
      this.save();
    },

    isOptionSelected(index) {
      return this.currentSelected.includes(index);
    },

    submitCurrent() {
      if (this.currentSelected.length === 0) return;

      const q = this.currentQuestion;
      const current = this.currentState;
      current.submitted = true;

      if (this.hasOfficialKey) {
        // Calculăm corectitudinea
        const correctIndices = q.answers
          .map((a, i) => (a.isCorrect ? i : null))
          .filter((i) => i !== null);

        const isExactMatch =
          correctIndices.length === current.selected.length &&
          correctIndices.every((i) => current.selected.includes(i));

        current.isCorrect = isExactMatch;
      } else {
        // Cheia oficială încă nu a fost sincronizată
        current.isCorrect = null;
      }

      this.save();
    },

    resetCurrent() {
      const current = this.currentState;
      current.selected = [];
      current.submitted = false;
      current.isCorrect = null;
      this.save();
    },

    next() {
      if (this.currentIndex < this.questions.length - 1) {
        this.currentIndex++;
        this.save();
      }
    },

    prev() {
      if (this.currentIndex > 0) {
        this.currentIndex--;
        this.save();
      }
    },

    jumpTo(index) {
      if (index >= 0 && index < this.questions.length) {
        this.currentIndex = index;
        this.paletteOpen = false;
        this.save();
      }
    },

    resetAllProgress() {
      if (confirm('Sigur dorești să resetezi tot progresul pentru acest capitol?')) {
        this.state = {};
        this.currentIndex = 0;
        localStorage.removeItem(storageKey);
      }
    },

    // Status pentru un index specific de întrebare
    getQuestionStatus(index) {
      const q = this.questions[index];
      const s = this.state[q.guid];
      if (!s || !s.submitted) return 'unanswered';
      if (s.isCorrect === true) return 'correct';
      if (s.isCorrect === false) return 'wrong';
      return 'submitted-unverified';
    },

    // Statistici globale
    get stats() {
      let total = this.questions.length;
      let answered = 0;
      let correct = 0;
      let wrong = 0;

      for (let i = 0; i < total; i++) {
        const status = this.getQuestionStatus(i);
        if (status === 'correct') {
          answered++;
          correct++;
        } else if (status === 'wrong') {
          answered++;
          wrong++;
        } else if (status === 'submitted-unverified') {
          answered++;
        }
      }

      const unanswered = total - answered;

      return {
        total,
        answered,
        correct,
        wrong,
        unanswered,
        correctPercent: total > 0 ? (correct / total) * 100 : 0,
        wrongPercent: total > 0 ? (wrong / total) * 100 : 0,
        unansweredPercent: total > 0 ? (unanswered / total) * 100 : 100,
        percent: total > 0 ? Math.round((answered / total) * 100) : 0,
      };
    },
  };
}

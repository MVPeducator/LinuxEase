// LinuxEase shared logic
document.documentElement.classList.add('js');

// Mobile hamburger menu
const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');
toggle?.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});

// Command search and category filter (commands.html)
const search = document.querySelector('#search');
if (search) {
  const category = document.querySelector('#category');
  const rows = [...document.querySelectorAll('#command-rows tr')];
  const count = document.querySelector('#result-count');

  const filterRows = () => {
    const term = search.value.trim().toLowerCase();
    let shown = 0;
    rows.forEach(row => {
      const matchesText = row.textContent.toLowerCase().includes(term);
      const matchesCategory = category.value === 'all' || row.dataset.category === category.value;
      row.hidden = !(matchesText && matchesCategory);
      if (!row.hidden) shown++;
    });
    count.textContent = shown
      ? `Showing ${shown} of ${rows.length} commands`
      : 'No commands match. Try another keyword or choose All categories.';
  };

  search.addEventListener('input', filterRows);
  category.addEventListener('change', filterRows);
  filterRows();
}

// Chmod calculator (chmod.html)
const chmodForm = document.querySelector('#chmod-form');
if (chmodForm) {
  const command = document.querySelector('#command');
  const status = document.querySelector('#copy-status');

  const calculate = () => {
    let octal = '';
    let symbolic = '-'; // leading dash means a regular file
    chmodForm.querySelectorAll('fieldset').forEach(group => {
      let digit = 0;
      group.querySelectorAll('input').forEach(box => {
        if (box.checked) digit += Number(box.value); // r=4, w=2, x=1
        symbolic += box.checked ? box.dataset.letter : '-';
      });
      octal += digit;
    });
    document.querySelector('#octal').textContent = octal;
    document.querySelector('#symbolic').textContent = symbolic;
    command.textContent = `chmod ${octal} filename`;
    status.textContent = '';
  };

  chmodForm.addEventListener('change', calculate);
  document.querySelector('#copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(command.textContent);
      status.textContent = 'Command copied';
    } catch {
      status.textContent = 'Could not copy. Select the command and copy it manually.';
    }
  });
  calculate();
}

// Quiz (quiz.html)
const quizForm = document.querySelector('#quiz-form');
if (quizForm) {
  // correct = index of the right option
  const answers = [
    { correct: 0, why: 'ls lists directory contents.' },
    { correct: 1, why: 'pwd means print working directory.' },
    { correct: 2, why: 'mkdir makes a directory.' },
    { correct: 3, why: 'grep searches file contents for a pattern.' },
    { correct: 1, why: 'chmod changes permissions; chown changes ownership.' },
    { correct: 0, why: '6 is read (4) plus write (2).' },
    { correct: 2, why: 'ps reports running processes.' },
    { correct: 1, why: 'ping sends test packets to a host.' },
    { correct: 2, why: 'mv moves and renames files.' },
    { correct: 3, why: 'sudo runs a command as another user, root by default.' }
  ];
  const questions = [...quizForm.querySelectorAll('.question')];
  const [prev, next, submit, retry] = ['prev', 'next', 'submit', 'retry'].map(id => document.getElementById(id));
  const score = document.querySelector('#score');
  const error = document.querySelector('#quiz-error');
  let current = 0;
  let graded = false;

  const show = index => {
    current = index;
    questions.forEach((q, i) => { q.hidden = i !== current; });
    prev.hidden = current === 0;
    next.hidden = current === questions.length - 1;
    submit.hidden = !next.hidden;
    error.textContent = '';
  };
  const chosen = q => q.querySelector('input:checked');

  prev.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));

  quizForm.addEventListener('submit', event => {
    event.preventDefault();
    if (graded) return;
    const missing = questions.findIndex(q => !chosen(q));
    if (missing !== -1) {
      show(missing);
      error.textContent = `Answer question ${missing + 1} before submitting.`;
      return;
    }
    graded = true;
    let total = 0;
    questions.forEach((q, i) => {
      const { correct, why } = answers[i];
      const picked = Number(chosen(q).value);
      const labels = q.querySelectorAll('label');
      labels[correct].classList.add('correct');
      if (picked === correct) total++;
      else labels[picked].classList.add('wrong');
      q.querySelector('.feedback').textContent = `${picked === correct ? 'Correct.' : 'Incorrect.'} ${why}`;
      q.querySelectorAll('input').forEach(input => { input.disabled = true; });
      q.hidden = false;
    });
    prev.hidden = next.hidden = submit.hidden = true;
    retry.hidden = false;
    error.textContent = '';
    score.textContent = `You scored ${total} out of ${questions.length} (${Math.round(total / questions.length * 100)}%).`;
    score.hidden = false;
    score.focus();
  });

  retry.addEventListener('click', () => {
    graded = false;
    quizForm.reset();
    quizForm.querySelectorAll('input').forEach(input => { input.disabled = false; });
    quizForm.querySelectorAll('label').forEach(l => l.classList.remove('correct', 'wrong'));
    quizForm.querySelectorAll('.feedback').forEach(p => { p.textContent = ''; });
    score.hidden = retry.hidden = true;
    show(0);
  });
}

// Contact form validation (contact.html)
const contactForm = document.querySelector('#contact-form');
if (contactForm) {
  const success = document.querySelector('#form-success');
  const rules = {
    name: v => v ? '' : 'Enter your name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email, like name@example.com.',
    type: v => v ? '' : 'Choose a type of message.',
    message: v => v.length >= 20 ? '' : 'Write at least 20 characters.'
  };

  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    success.hidden = true;
    let firstInvalid = null;
    Object.entries(rules).forEach(([id, rule]) => {
      const field = document.getElementById(id);
      const problem = rule(field.value.trim());
      document.getElementById(`${id}-error`).textContent = problem;
      field.classList.toggle('invalid', Boolean(problem));
      field.setAttribute('aria-invalid', String(Boolean(problem)));
      if (problem && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    const confirmation = 'Your entries passed all checks. This demo does not send them.';
    alert(confirmation);
    success.textContent = confirmation;
    success.hidden = false;
    contactForm.reset();
  });
}

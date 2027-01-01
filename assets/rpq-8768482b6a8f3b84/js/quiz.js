import { icon, back, next, head } from './ui.js';
import { read, write } from './session.js';
import { validCall, draft, rememberDraft } from './draft.js';

export const questions = [
  {
    question: '어떤 인수를 안전하게 뺄 수 있을까요?',
    context: '모든 호출에서 아래 코드를 씁니다. 예매 정보는 계산하는 동안 바뀌지 않습니다.',
    sample: 'total(booking, booking.hour)',
    options: ['예매 정보 booking', '상영 시각 booking.hour', '두 인수 모두'],
    correct: 1,
    reasons: ['금액 계산에는 예매 인원 booking.count도 필요합니다.', '예매 정보가 이미 있으므로 함수 안에서 같은 상영 시각을 읽을 수 있습니다.', '상영 시각과 인원을 읽을 수 있도록 booking은 남겨 둡니다.']
  },
  {
    question: '호출문을 한 줄로 고쳐 보세요',
    context: '이제 total 함수 안에서 상영 시각을 읽습니다. 아래 호출에서 필요한 인수만 남겨 전체 호출문을 입력하세요.',
    sample: 'total(booking, booking.hour);',
    correct: 0,
    reasons: ['함수에는 예매 정보만 건넵니다. 이제 시각을 두 번 지정할 일이 없습니다.']
  },
  {
    question: '오전 11시 상영 영화를 세 명이 본다면?',
    context: '11시 전에는 한 명에 8,000원, 11시부터는 12,000원입니다. 정상적인 호출의 변경 전후 결과를 고르세요.',
    sample: 'const booking = { hour: 11, count: 3 };',
    options: ['24,000원 → 36,000원', '24,000원 → 24,000원', '36,000원 → 36,000원'],
    correct: 2,
    reasons: ['조회 위치만 옮겼습니다. 기존 코드에도 같은 요금 규칙이 적용됩니다.', '11은 11보다 작지 않습니다. 11시 정각은 일반 요금입니다.', '두 함수 모두 일반 요금을 적용합니다. 12,000원에 세 명을 곱해 36,000원입니다.']
  },
  {
    question: '할인 행사에도 시각을 빼도 될까요?',
    context: '오후 2시 영화에 조조 할인을 적용하려고 행사 화면에서는 할인 기준 시각으로 오전 9시를 따로 넘깁니다.',
    sample: 'total(booking, 9)',
    options: ['기준 시각이 독립적인 입력이므로 유지한다', '무조건 booking.hour로 바꾼다', '현재 시각을 조회해서 대체한다'],
    correct: 0,
    reasons: ['행사 기준 시각과 상영 시각은 목적이 다릅니다. 의도된 할인 규칙을 먼저 보존해야 합니다.', '상영 시각인 오후 2시를 쓰면 기존 조조 할인이 사라집니다.', '현재 시각은 호출 시점에 따라 달라져 같은 예매에도 서로 다른 금액이 나올 수 있습니다.']
  }
];

function choices(q) {
  return q.options ? `<div class="answers">${q.options.map((label,i) =>
    `<button data-choice="${i}"><span>${'ABC'[i]}</span>${label}</button>`).join('')}</div>` :
    `<form class="entry" autocomplete="off">
      <label for="answer">변경 후 호출문</label>
      <div><input id="answer" name="answer" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="80" aria-describedby="feedback" placeholder="여기에 코드를 입력하세요" required>
      <button class="primary" type="submit">확인</button></div>
    </form>`;
}
const qlink = n => '?view=quiz&q=' + (n+1);

export class Quiz {
  title = '연습 문제';
  render(root, { index }) {
    const q = questions[index];
    this.title += ' ' + (index+1);
    root.innerHTML = `<div class="wrap narrow lesson quiz-page">
      ${head('03 / Practice', '연습 문제', '직접 고르고, 고쳐 보고, 언제 이 기법을 쓸지 판단해 보세요.')}
      <section class="panel quiz-card">
        <div class="quiz-top"><span class="progress"></span>
          <nav aria-label="문제 선택">${questions.map((_,i) =>
             `<a href="${qlink(i)}" data-route="quiz" ${i === index ? 'aria-current="step"' : ''}>${i+1}</a>`).join('')}</nav></div>
        <h2>${q.question}</h2><p>${q.context}</p>
        <pre><code>${q.sample}</code></pre>
        ${choices(q)}
        <div id="feedback" role="status" aria-live="polite"></div>
        <div class="quiz-actions"></div>
      </section>
      <div class="lesson-foot">${back('코드 비교','code')}<button class="plain restart">${icon('reset')}처음부터 풀기</button></div>
    </div>`;

    const stored = read('answers');
    const answers = questions.map((item,i) => stored?.[i] === item.correct ? item.correct : null);
    const input = root.querySelector('#answer');
    const feedback = root.querySelector('#feedback');
    const update = () => {
      const passed = answers.filter(n => n !== null).length;
      root.querySelector('.progress').textContent = '해결 ' + passed + ' / ' + questions.length;
      root.querySelectorAll('.quiz-top a').forEach((link,i) => {
        link.classList.toggle('passed', answers[i] !== null);
        link.setAttribute('aria-label', (i+1) + '번 문제' + (answers[i] !== null ? ', 해결' : ''));
      });
      const action = root.querySelector('.quiz-actions');
      action.replaceChildren();
      if (answers[index] === null) return;
      if (passed === questions.length) {
        action.innerHTML = `<p><strong>네 문제를 모두 풀었습니다.</strong> 같은 값을 안전하게 읽을 수 있을 때만 매개변수를 줄이세요.</p>${next('개념 정리하기','guide')}`;
      } else {
        const following = answers.findIndex((value, i) => i > index && value === null);
        const nextIndex = following < 0 ? answers.indexOf(null) : following;
        action.innerHTML = `<a class="primary" data-route="quiz" href="${qlink(nextIndex)}">다음 문제${icon('arrow')}</a>`;
      }
    };
    const show = (choice, restored = false) => {
      const pass = choice === q.correct;
      const message = q.reasons[choice] ?? 'total 뒤의 괄호 안에 booking 하나만 남겨 보세요. 인수의 이름과 대소문자를 확인하세요.';
      feedback.className = pass ? 'positive' : 'retry';
      feedback.innerHTML = icon(pass ? 'quiz' : 'bulb') + '<p><strong>' + (pass ? '정답입니다.' : '한 번 더 생각해 보세요.') + '</strong> ' + message + '</p>';
      for (const option of root.querySelectorAll('[data-choice]')) {
        const selected = Number(option.dataset.choice) === choice;
        option.classList.toggle('right', selected && pass);
        option.classList.toggle('wrong', selected && !pass);
        option.setAttribute('aria-pressed', String(selected));
        option.disabled = pass && !selected;
        if (pass && selected) option.setAttribute('aria-disabled','true');
      }
      if (pass) {
        answers[index] = choice;
        if (input) {
          input.value = 'total(booking);';
          input.readOnly = true;
          input.form.querySelector('button').disabled = true;
          rememberDraft('');
        }
        if (!restored) write('answers', answers);
      }
      update();
    };
    if (input) {
      input.value = draft();
      input.addEventListener('input', () => {
        rememberDraft(input.value);
        feedback.replaceChildren();
      });
      input.form.onsubmit = e => {
        e.preventDefault();
        show(validCall(input.value) ? 0 : -1);
      };
    }
    for (const option of root.querySelectorAll('[data-choice]')) {
      option.addEventListener('click', () => {
        if (answers[index] !== null) return;
        show(Number(option.dataset.choice));
      });
    }
    if (answers[index] !== null) show(answers[index], true);
    else update();

    root.querySelector('.restart').onclick = () => {
      if ((draft() || answers.some(n => n !== null)) && !window.confirm('풀이 기록과 입력한 코드를 지울까요?')) return;
      write('answers', []);
      rememberDraft('');
      const link = root.querySelector('.quiz-top a');
      link.click();
    };
  }
}

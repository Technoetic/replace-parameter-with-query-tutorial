import { total as before } from './before.js';
import { total as after } from './after.js';
import { cases, time, won } from './cinema.js';
import { icon, next, back, head, escapeHtml } from './ui.js';

const steps = [
  ['호출부 확인', '모든 호출이 두 번째 인수에 booking.hour를 넘기는지 확인합니다. 다른 시각을 의도적으로 넘기는 호출이 있다면 먼저 그 이유를 살핍니다.'],
  ['조회 옮기기', '함수 안에서 booking.hour를 읽습니다. 이 예제에서 booking은 값이 고정된 일반 객체이므로 조회 시점을 옮겨도 같은 시각을 얻습니다.'],
  ['매개변수 제거', '선언의 hour와 모든 호출의 두 번째 인수를 함께 지웁니다. 요금 계산식은 그대로 두고 마지막으로 결과를 비교합니다.']
];
function highlight(line) {
  return escapeHtml(line).replace(/\b(function|const|return|total|8000|12000|11|hour)\b/g, token => {
    const cls = token === 'total' ? 'fn' : token === 'hour' ? 'hour' : /\d/.test(token) ? 'num' : 'key';
    return '<span class="' + cls + '">' + token + '</span>';
  });
}

// Display the same two functions that run in the experiment and in the comparison.
function snippet(kind) {
  const old = kind === 'before';
  const fn = old ? before : after;
  const call = old ? 'total(booking, booking.hour);' : 'total(booking);';
  const lines = fn.toString().split('\n');
  const empty = old ? [''] : [];
  const formatted = [call, '', lines[0], ...empty, ...lines.slice(1)];
  let n = 0;
  const html = formatted.map((line, i) => {
    const blank = old && i === 3;
    const group = i === 0 ? '0 2' : i === 2 ? '2' : i === 3 && !old ? '1' : '';
    return '<span class="line" data-n="' + (blank ? '' : ++n) + '" data-step="' + group + '">' + highlight(line) + '</span>';
  }).join('\n');
  return `<section class="panel snippet ${kind}">
    <div class="snippet-bar"><h2>${old ? '변경 전' : '변경 후'}</h2><span>${old ? '매개변수 2개' : '매개변수 1개'}</span></div>
    <pre tabindex="0" aria-label="${old ? '변경 전' : '변경 후'} 자바스크립트 코드"><code>${html}</code></pre>
  </section>`;
}

function verification() {
  const rows = cases();
  const passed = rows.filter(row => row.before === row.after).length;
  const data = rows.map(row => `<tr><td>${time(row.hour)}</td><td>${row.count}명</td><td>${won(row.before)}</td><td>${won(row.after)}</td><td>${row.before === row.after ? '일치' : '다름'}</td></tr>`).join('');
  return `<div class="verification" role="status"><strong>${icon(passed === rows.length ? 'quiz' : 'warning')}${rows.length}개 조합 중 ${passed}개 일치</strong>
      <p>변경 전 코드에 상영 시각을 그대로 넘겼을 때의 결과입니다. 오전 11시부터는 일반 요금을 적용합니다.</p></div>
    <details class="cases"><summary>시각과 인원별 결과 보기</summary>
      <table><caption class="sr-only">영화 예매 금액 비교</caption>
      <thead><tr><th>시각</th><th>인원</th><th>변경 전</th><th>변경 후</th><th>결과</th></tr></thead>
      <tbody>${data}</tbody></table>
    </details>`;
}

export class Code {
  title = '코드 비교';
  render(root) {
    root.innerHTML = `<div class="wrap lesson">
      ${head('02 / Code comparison', '상영 시각을 읽는 위치를 옮깁니다', '요금을 계산하는 식은 그대로입니다. 아래 단계마다 강조되는 줄을 비교해 보세요.')}
      <div class="steps" role="group" aria-label="코드에서 살펴볼 부분">
      ${steps.map(([title], i) => `<button data-index="${i}"><span>${i+1}</span>${title}</button>`).join('')}</div>
      <div class="compare">${snippet('before')}${snippet('after')}</div>
      <div class="cue">${icon('bulb')}<p aria-live="polite"></p></div>
      <section class="panel verify">
        <div class="verify-head"><div><h2>같은 예매, 같은 금액일까요?</h2><p>상영 시각 4개와 인원 1~6명의 모든 조합으로 두 함수를 실행합니다.</p></div>
        <button class="secondary" id="verify">${icon('play')}결과 비교하기</button></div>
        <div class="verification-results" aria-live="polite"></div>
      </section>
      <div class="lesson-foot">${back('요금 실험','lab')}${next('연습 문제 풀기','quiz')}</div>
    </div>`;
    const focusStep = index => {
      for (const option of root.querySelectorAll('[data-index]')) {
        option.setAttribute('aria-pressed', String(option.dataset.index === index));
      }
      for (const line of root.querySelectorAll('.line')) {
        line.classList.toggle('lit', line.dataset.step.split(' ').includes(index));
      }
      root.querySelector('.cue p').textContent = steps[index][1];
    };
    focusStep('0');
    root.querySelector('.steps').addEventListener('click', e => {
      const option = e.target.closest('button');
      if (option) focusStep(option.dataset.index);
    });
    root.querySelector('#verify').onclick = e => {
      root.querySelector('.verification-results').innerHTML = verification();
      e.currentTarget.innerHTML = icon('reset') + '다시 비교하기';
    };
  }
}
